import { BibleUploadFormat } from '../types';

// 1. CSV Parser
export const parseBibleCSV = (csvText: string): BibleUploadFormat | null => {
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return null;

  // Detect Delimiter
  const sample = lines.slice(0, 5).join('\n');
  const commaCount = (sample.match(/,/g) || []).length;
  const semiCount = (sample.match(/;/g) || []).length;
  const separator = semiCount > commaCount ? ';' : ',';

  const booksMap = new Map<string, Map<number, {number: number, text: string}[]>>();
  
  // Detect Header Row
  let startIndex = 0;
  const firstLineLower = lines[0].toLowerCase();
  const headerKeywords = ['livro', 'book', 'biblebook', 'capitulo', 'chapter', 'versiculo', 'verse', 'texto', 'text'];
  if (headerKeywords.some(k => firstLineLower.includes(k))) {
    startIndex = 1;
  }

  let successCount = 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    let currentPos = 0;
    const parts: string[] = [];
    
    for (let c = 0; c < 3; c++) {
      const nextSep = line.indexOf(separator, currentPos);
      if (nextSep === -1) break; 
      parts.push(line.substring(currentPos, nextSep).trim());
      currentPos = nextSep + 1;
    }

    if (parts.length < 3) continue;

    let textPart = line.substring(currentPos).trim();
    if ((textPart.startsWith('"') && textPart.endsWith('"')) || (textPart.startsWith("'") && textPart.endsWith("'"))) {
      textPart = textPart.slice(1, -1); 
    }
    textPart = textPart.replace(/""/g, '"');

    let bookName = parts[0];
    if (bookName.startsWith('"') && bookName.endsWith('"')) bookName = bookName.slice(1, -1);

    const chapter = parseInt(parts[1]);
    const verse = parseInt(parts[2]);

    if (!bookName || isNaN(chapter) || isNaN(verse) || !textPart) continue;

    if (!booksMap.has(bookName)) booksMap.set(bookName, new Map());
    const chapters = booksMap.get(bookName)!;
    if (!chapters.has(chapter)) chapters.set(chapter, []);
    chapters.get(chapter)!.push({ number: verse, text: textPart });
    successCount++;
  }

  if (successCount === 0) return null;

  const books = Array.from(booksMap.entries()).map(([name, chaptersMap]) => {
    return {
      name,
      chapters: Array.from(chaptersMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([number, verses]) => ({
           number,
           verses: verses.sort((a, b) => a.number - b.number)
        }))
    };
  });

  return { version: "Importado CSV", books };
};

// 2. Smart JSON Parser (Handles multiple formats)
export const normalizeBibleJSON = (json: any): BibleUploadFormat | null => {
  // Case A: Correct Format ({ books: [...] })
  if (json.books && Array.isArray(json.books)) {
    return json as BibleUploadFormat;
  }

  let booksList: any[] = [];
  
  // Case B: Root is Array ([ {name: "Gen", ...}, ... ])
  if (Array.isArray(json)) {
    booksList = json;
  } 
  // Case C: Root object with a property containing the array (common: "data", "bible")
  else if (typeof json === 'object') {
     const possibleKeys = ['data', 'bible', 'livros', 'oldTestament', 'newTestament'];
     for (const key of possibleKeys) {
       if (Array.isArray(json[key])) {
         booksList = json[key];
         break;
       }
     }
  }

  if (booksList.length === 0) return null;

  // Process the list of books to match our specific format
  const normalizedBooks = booksList.map((b: any) => {
    const name = b.name || b.book || b.livro || b.abbrev || "Livro Desconhecido";
    let chapters: any[] = [];

    // Sub-case: Chapters is an array of arrays of strings (common in BR JSONs: [ ["v1", "v2"], ... ])
    if (Array.isArray(b.chapters) && Array.isArray(b.chapters[0])) {
      chapters = b.chapters.map((chap: string[], idx: number) => ({
        number: idx + 1,
        verses: chap.map((txt: string, vIdx: number) => ({
          number: vIdx + 1,
          text: txt
        }))
      }));
    }
    // Sub-case: Chapters is array of objects
    else if (Array.isArray(b.chapters)) {
      chapters = b.chapters.map((chap: any, idx: number) => {
        // Handle if chapter has explicit number or use index
        const cNum = chap.number || chap.capitulo || (idx + 1);
        // Handle verses
        let verses: any[] = [];
        if (Array.isArray(chap.verses)) {
           verses = chap.verses; 
        } else if (typeof chap === 'object') {
          // Sometimes verses are keys "1": "text"
          verses = Object.keys(chap).map(k => {
             const vNum = parseInt(k);
             if (!isNaN(vNum)) return { number: vNum, text: chap[k] };
             return null;
          }).filter(v => v !== null);
        }
        return { number: cNum, verses };
      });
    }

    return { name, chapters };
  });

  // Filter out any failed conversions
  const validBooks = normalizedBooks.filter(b => b.chapters.length > 0);
  
  if (validBooks.length > 0) {
    return { version: json.version || "Importado", books: validBooks };
  }

  return null;
};