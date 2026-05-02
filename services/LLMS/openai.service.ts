import OpenAI from "openai";
import keys from "../../configs/env.config";
import { generateHash } from "../../utils/hashing";
import { VectorDBService } from "../vectorDB.service";
import crypto from "crypto";

const client = new OpenAI({
    apiKey: keys.OPENAI_API_KEY,
});

const getEmbedding = async (text: string) => {
    const embedding = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
        encoding_format: "float",
    });
    return embedding?.data[0]?.embedding;
};


const openAIChat = async (userMessage: string, systemPrompt: string, temp = 0.1, max_tokens = 60, model = 'gpt-4o-mini') => {
    
    await VectorDBService.createCollection("cache", 1536);

    
    // STEP 1: CREATE THE CACHE KEY (Drawer Label)
    
    // Hash the system prompt so it's a short string, not a giant paragraph
    const systemPromptHash = await generateHash(systemPrompt);
    
    // Combine the hash + parameters to make our specific drawer label.
    const partitionKey = `${systemPromptHash}_${temp}_${max_tokens}_${model}`;
    

   
    // STEP 2: EMBEDDING (Turn user message to Math)
   
    const embedding = await getEmbedding(userMessage);

    if (!embedding) {
        throw new Error("Failed to generate embedding");
    }


   
    // STEP 3: SIMILARITY LOOKUP (Check the drawer)
    const dbMatch = await VectorDBService.search("cache", embedding, {
        must: [
            {
                key: "partition_key",
                match: {
                    value: partitionKey,
                },
            },
        ],
    });

    const firstMatch = dbMatch[0];
    if (firstMatch && firstMatch.score >= 0.95 && firstMatch.payload) {
        console.log("CACHE HIT! Returning saved answer.");
        return firstMatch.payload;
    }


    // STEP 4: CACHE MISS FALLBACK & STORAGE

    console.log("CACHE MISS! Asking OpenAI...");
    
    const res = await client.chat.completions.create({
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
        ],
        temperature: temp,
        max_tokens: max_tokens,
        model: model,
    });

    const choice = res.choices[0];
    if (!choice) {
        throw new Error("No choices returned from OpenAI");
    }

    // Build the ultimate storage payload to save into the database
    const cachePayloadToSave = {
        // From Step 1
        partition_key: partitionKey, 
        
        // From Step 2
        originalUserMessage: userMessage,
        embedding: embedding,
        
        // From Step 4 (The LLM Data)
        LLM_Response: choice.message.content,
        temperature: temp,
        max_tokens: max_tokens,
        model: res.model,
        finish_reason: choice.finish_reason,
        usage: res.usage,
        timestamp: Date.now()
    };
    const points = [
        {
            id: crypto.randomUUID(),
            vector: embedding,
            payload: cachePayloadToSave
        }
    ]

    await VectorDBService.insertVectors("cache", points);

    return cachePayloadToSave;
}


openAIChat('What is the color of the sky?', 'You are a helpful science teacher.', 0.1, 60, 'gpt-4o-mini').then((res) => {
    console.log("Final Payload:", res);
});