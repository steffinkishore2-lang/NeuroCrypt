# **App Name**: NeuroCrypt

## Core Features:

- Secure Chatbot Interface: A chatbot interface that handles user input and unlocks vault actions based on hidden commands or correct keys. The chatbot should seamlessly switch between normal conversation mode and secure command processing without exposing the vault's underlying logic.
- Encrypted File Vault: Stores files (images, documents, videos) with end-to-end encryption. Files are only accessible when unlocked using the correct key and biometric authentication.
- Per-File Unique Key Encryption: Each file is encrypted with a unique secret key (word, number, or word+number). Keys are hashed and salted for secure storage. AES-256-GCM encryption ensures data confidentiality.
- Text-Based Unlock with Biometric Authentication: Users must type the exact secret key and pass Face or Fingerprint authentication to unlock a file. This process validates spelling accuracy and biometrics for secure access.
- Voice-Based Unlock with Biometric Authentication: Users speak the secret key, which is converted to text and validated against the stored key. Face or Fingerprint authentication is also required. AI-powered speech-to-text processing and validation enhance accuracy.
- Anomaly Detection Tool: Optional AI-driven behavior analysis to detect unusual access patterns, potentially indicating a security breach. This acts as a tool providing suggestions and reasoning, allowing the security analyst to determine whether any actions need to be taken based on those reasoning outputs.
- Secure Key Change: Allow users to change secret key without re-uploading the file, which means keeping track of how the files and their encryption is kept. Support lockout functionality after multiple incorrect unlock attempts, increasing security against brute-force attacks.

## Style Guidelines:

- Primary color: Deep indigo (#4B0082), evoking a sense of security, intelligence, and sophistication.
- Background color: Light gray (#F0F0F0), providing a neutral backdrop that emphasizes content clarity and avoids distractions.
- Accent color: Electric violet (#8F00FF), drawing attention to calls to action.
- Body and headline font: 'Inter', a grotesque-style sans-serif known for its modern and neutral appearance, suitable for headlines and body text.
- Code font: 'Source Code Pro' for displaying code snippets, a monospaced sans-serif known for its clarity and readability.
- Use minimalist icons that reflect security, encryption, and AI themes.
- Subtle, secure transitions during file unlock and access to enhance the user experience while maintaining a focus on security.