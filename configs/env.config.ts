import dotenv from 'dotenv';
dotenv.config();

const requiredAPIKeys = {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY
}

function getRequiredAPIKeys(){
    const keys:Record<string,string> = {};
    for (const [key, value] of Object.entries(requiredAPIKeys)) {
        if (!value) {
            throw new Error(`Missing required API key: ${key}`);
        }
        keys[key] = value;
    }
    return keys;
}

const keys = getRequiredAPIKeys();

export default keys;