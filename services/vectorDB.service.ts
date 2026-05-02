import { QdrantClient } from "@qdrant/js-client-rest";

// const client = new QdrantClient({
//     url: "https://xyz-example.eu-central.aws.cloud.qdrant.io",
//     apiKey: "your-api-key",
// });

interface IPoints {
    id: string;
    vector: number[];
    payload: Record<string, any>;
}

export class VectorDBService {
    private static client = new QdrantClient({ host: "localhost", port: 6333 });

    static async createCollection(collectionName: string = 'cache', dimension: number = 1536) {
        const collections = await VectorDBService.client.getCollections();
        if (collections.collections.find((collection) => collection.name === collectionName)) {
            return;
        }
        await VectorDBService.client.createCollection(collectionName, {
            vectors: { size: dimension, distance: "Cosine" },
        });
    }

    static async insertVectors(collectionName: string, points: Array<IPoints>) {
        const operationInfo = await VectorDBService.client.upsert(collectionName, {
            wait: true,
            points
        });

        console.debug(operationInfo);
    }

    static async search(collectionName: string, vector: number[], filter?: any) {
        const response = await VectorDBService.client.search(collectionName, {
            vector: vector,
            filter: filter,
            limit: 1,
            with_payload: true,
        });
        return response;
    }
    
}

