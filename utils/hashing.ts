// SHA-256 Hashing function
export async function generateHash(str: string) : Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

// const msg1 = 'AI is future';
// const msg2 = 'AI is Future';
// const msg3 = 'AI is future'

// generateHash(msg1).then((hash) => console.log('Hashed String for : ', msg1, 'is', hash)).catch((error) => console.error('Error:', error));
// generateHash(msg2).then((hash) => console.log('Hashed String for : ', msg2, 'is', hash)).catch((error) => console.error('Error:', error));
// generateHash(msg3).then((hash) => console.log('Hashed String for : ', msg3, 'is', hash)).catch((error) => console.error('Error:', error));

// Hashed String for :  AI is future is f09f1919b190739d8bd9da6e71c4b1af892f9f073e524613c9 (Original Message)
// Hashed String for :  AI is Future is 77893b267a66b02e7afbfe366eb6c9f55936c73e8abd9b862d (Even if there is a small change in the message it is coming out as different, this is good for cache key)
// Hashed String for :  AI is future is f09f1919b190739d8bd9da6e71c4b1af892f9f073e524613c9 (See if we hash the same message it is coming out as same)