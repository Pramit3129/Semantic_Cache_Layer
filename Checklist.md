step-1

[✅] Create a System Prompt Hash: Run your system prompt text through a hashing algorithm (like SHA-256) to generate a short, unique string.

[✅] Group the LLM Parameters: Create a structured object or string containing your model_id, temperature, and max_tokens.

[✅] Combine into a Partition Key: Combine the system prompt hash and the parameters into a single string (e.g., hash_temp_maxtokens_model). This will be used to filter your vector database so you only search for similar user prompts within the same exact configuration.

step-2

[ ] Extract the text: Isolate the user's actual prompt string (e.g., "what is the colour of sky?") from the incoming request.

[ ] Call the Embedding API: Send that exact string to OpenAI's text-embedding-3-small model.

[ ] Store the Vector: Extract the resulting array of numbers from the API response (e.g., [0.012, -0.045, 0.103...]). This array is the mathematical "coordinate" you will use to search your cache!