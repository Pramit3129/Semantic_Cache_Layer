# Hashing.ts

## We are using SHA-256 (Secure Hash Algorithm).

### Step 1: Encoding
The first part of our code is:

```typescript
const encoder = new TextEncoder(); 
const data = encoder.encode(str);
```

Computers are incredibly smart, but they are actually quite bad at understanding the alphabet. 
They only speak binary (1s and 0s).

Think of TextEncoder as a Universal Translator. 
If we give it the word "Hi", it looks up each letter in a giant codebook (called UTF-8) 
and swaps the letters for numbers.

The letter 'H' becomes 72.

The letter 'i' becomes 105.

So, encoder.encode("Hi") turns our text into a Uint8Array (a list of 8-bit numbers): [72, 105]. 

The hashing algorithm requires these numbers because 
it performs heavy-duty math that doesn't work on letters!

Fact: If we change that "H" to a lowercase "h", the number would change to 104, and the final hash would look completely different. 

This is why hashes are so great for security

### Step 2: Hashing Machine

The 'machine' takes your list of numbers and crunches them
```typescript
const hashBuffer = await crypto.subtle.digest('SHA-256', data);
```
Think of crypto.subtle.digest as a high-security blender.

The Input: It takes that list of numbers (data) you just created.

The Process: It performs intense mathematical "shuffling." It mixes, rotates, and swaps those numbers thousands of times based on the SHA-256 blueprint.

The Result (ArrayBuffer): It spits out a new, fixed-length set of data called an ArrayBuffer. This is the "raw hash," but it’s still in a binary format that looks like gibberish to us.

#### Why the await?
Hashing is a serious workout for the computer's processor. Because the computer doesn't want to freeze your screen while it does the math, it runs this task in the background. The await keyword tells your code: "Take a coffee break! Don't move to the next line until the blender is finished and we have the result."

#### Fact
SHA-256 is so complex that there are more possible hash combinations than there are atoms in the observable universe! 🌌 <br>
This is why it’s virtually impossible for two different inputs to produce the same hash.

### Step 3: Hexadecimal Transformation

```typescript
// 1. Turn the raw buffer into an array of numbers we can work with
const hashArray = Array.from(new Uint8Array(hashBuffer)); 

// 2. Map each number to a 2-character Hexadecimal string
const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
```
Think of the hashBuffer as a locked treasure chest. To see what's inside, we first wrap it in a Uint8Array, which basically puts each byte of data into its own little numbered cubby hole.

Now, we use two clever tricks to make it look like a standard hash:

`toString(16)`: This converts a regular number (0-255) into Hexadecimal (base-16). In Hex, we use digits 0-9 and letters a-f. It’s the "fashionista" version of numbers!

`padStart(2, '0')`: This is crucial! If a number is small (like 5), toString(16) just gives us "5". But a hash needs every "cubby hole" to have two characters.

> **So, padStart turns "5" into "05".**

Visualizing the "Padding"
Think of it like a digital clock. We don't want the time to look like 1:5:9. We want it to look like 01:05:09. padStart is the "0" that keeps everything lined up!

| Decimal | Hex   | Padded Hex | Notes |
|---------|-------|------------|-------|
| 5       | 5     | 05         | |
| 15      | f     | 0f         | |
| 16      | 10    | 10         | Already 2 digits! |
| 255     | ff    | ff         | Already 2 digits! |
---

## Real-World Simulation: "AI is future"
To see the whole transformation from a human sentence to a secure digital fingerprint, let's follow the sentence **"AI is future"** through the hashing factory.

### Phase 1: Encoding (The Map)
Before we can hash it, we must realize that hashing algorithms only speak numbers! `encoder.encode()` acts as our translator, converting each character into its "Universal ID Number" (UTF-8).
*   **The Letter 'A'** is 65.
*   **The Letter 'I'** is 73.
*   **A Space** is 32.

**Our input sentence becomes this list of numbers (Uint8Array):**
`[65, 73, 32, 105, 115, 32, 102, 117, 116, 117, 114, 101]`

> [!NOTE]
> This process is completely mathematical and predictable. The number for 'A' will always be 65, no matter which computer or browser you use! This consistency is the backbone of all digital text.

### Phase 2: The Hashing "Blender"
When we call `crypto.subtle.digest('SHA-256', data)`, the computer performs intense mathematical "shuffling." The result is a **raw ArrayBuffer**—a 32-byte chunk of seemingly random numbers.

**Raw Result (The Buffer):**
`[68, 175, 184, 10, 240, 52, 21, 233, ... and 24 more bytes]`

This is the "Unique Fingerprint." Even though it looks like random noise, it is **deterministic**: every single person who hashes "AI is future" will get this *exact* sequence of 32 numbers.

### Phase 3: Making it Readable (The Hex Label)
Now we apply the `toString(16).padStart(2, '0')` logic to make the result human-readable. Here is how the first few bytes morph into Hex:
1.  **68** becomes `44`
2.  **175** becomes `af`
3.  **184** becomes `b8`
4.  **10** becomes `0a` (Thanks to `padStart`!)

**The Final Result:**
`44afb80af03415e967888795906368d43c8091672322312b6f120173e1345f1b`

---

> [!IMPORTANT]
> **Sensitivity Check:** If you change the sentence to **"AI is Future"** (capital F), the whole string becomes unrecognizable (the first two characters change from `44` to `30`). This extreme sensitivity is why hashes are perfect for security!

> [!TIP]
> **Metacognitive Tip:** Hex is just a **view** of the data. The data itself is binary, but Hex makes it small and readable for us humans. If your hash isn't what you expect, check your encoding—did you accidentally include a hidden space or a newline?