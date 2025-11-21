// Frontend-only encryption using Web Crypto API

export async function encryptMessage(message: string): Promise<{ encrypted: string; key: string }> {
  // Generate a random encryption key
  const key = await crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256,
    },
    true,
    ["encrypt", "decrypt"]
  );

  // Export the key to share it
  const exportedKey = await crypto.subtle.exportKey("raw", key);
  const keyBase64 = btoa(String.fromCharCode(...new Uint8Array(exportedKey)));

  // Generate a random IV (initialization vector)
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Encode the message
  const encoder = new TextEncoder();
  const data = encoder.encode(message);

  // Encrypt the message
  const encryptedData = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    data
  );

  // Combine IV and encrypted data
  const combined = new Uint8Array(iv.length + encryptedData.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encryptedData), iv.length);

  // Convert to base64 for URL-safe transmission
  const encryptedBase64 = btoa(String.fromCharCode(...combined));

  return {
    encrypted: encryptedBase64,
    key: keyBase64,
  };
}

export async function decryptMessage(encrypted: string, keyBase64: string): Promise<string> {
  try {
    // Decode the encrypted data
    const combined = Uint8Array.from(atob(encrypted), (c) => c.charCodeAt(0));

    // Extract IV and encrypted data
    const iv = combined.slice(0, 12);
    const encryptedData = combined.slice(12);

    // Import the key
    const keyData = Uint8Array.from(atob(keyBase64), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey(
      "raw",
      keyData,
      {
        name: "AES-GCM",
        length: 256,
      },
      false,
      ["decrypt"]
    );

    // Decrypt the message
    const decryptedData = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      key,
      encryptedData
    );

    // Decode the message
    const decoder = new TextDecoder();
    return decoder.decode(decryptedData);
  } catch (error) {
    throw new Error("Failed to decrypt message. The link may be invalid or corrupted.");
  }
}
