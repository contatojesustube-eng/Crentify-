
/**
 * SERVIÇO DE INTEGRAÇÃO BUNNY.NET
 * 
 * O Bunny.net é utilizado para contornar os limites de 1MB do Firestore e os 
 * custos elevados de largura de banda do Firebase Storage para arquivos grandes.
 */

const BUNNY_STORAGE_ZONE = "crentify-storage"; // Substitua pelo nome da sua Storage Zone
const BUNNY_ACCESS_KEY = "be431d76-dbe6-4db8-9131-00bca5b60c3a8d6f1eb0-8871-4595-b2bf-8c4eb490b4c3"; // Chave fornecida
const BUNNY_PULL_ZONE_URL = "https://crentify.b-cdn.net"; // Substitua pela sua URL da Pull Zone

export const uploadToBunny = async (file: File, folder: string = "uploads"): Promise<string> => {
  const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
  const url = `https://storage.bunnycdn.com/${BUNNY_STORAGE_ZONE}/${folder}/${fileName}`;

  try {
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'AccessKey': BUNNY_ACCESS_KEY,
        'Content-Type': 'application/octet-stream',
      },
      body: file
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.Message || 'Erro no upload para Bunny.net');
    }

    // Retorna a URL pública da Pull Zone (CDN)
    return `${BUNNY_PULL_ZONE_URL}/${folder}/${fileName}`;
  } catch (error) {
    console.error('Erro no upload Bunny:', error);
    throw error;
  }
};
