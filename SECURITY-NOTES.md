# Security notes

Passphrases use `crypto.getRandomValues`. The strength checker is a plain-language estimate, not a guarantee, and runs locally. Account names are HTML-escaped before rendering (covered in QA). Nothing is transmitted anywhere.
