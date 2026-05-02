import OpenAI from "openai";
import keys from "../../configs/env.config";
import type { ChatCompletion } from "openai/resources";
const client = new OpenAI({
    apiKey: keys.OPENAI_API_KEY,
});


const openAIChat = async (message: string, temp = 0.1, max_tokens = 60, model = 'gpt-4o-mini') => {
    const embedding = await getEmbedding(message);
    const res = await client.chat.completions.create({
        messages: [{ role: 'user', content: message }],
        temperature: temp,
        max_tokens: max_tokens,
        model: model,
    });
    const LLM_Parameters = {
        temperature: temp,
        max_tokens: max_tokens,
        model: res.model,
    }

    const LLM_Response = {
        LLM_Response: res.choices[0]?.message.content,
        embedding,
        originalUserMessage: message,
        ...LLM_Parameters
    }
    return LLM_Response;
}

const getEmbedding = async (text: string) => {
    const embedding = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
        encoding_format: "float",
    });

    return embedding?.data[0]?.embedding;
};


openAIChat('Hello', 0.1, 60, 'gpt-4o-mini').then((res) => {
    console.log(JSON.stringify(res));
});


