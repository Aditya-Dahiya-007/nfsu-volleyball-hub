// --- hash-generator.js FILE ---
// Make sure you have run 'npm install bcryptjs'

const bcrypt = require('bcryptjs');
const password = 'admin123';
const saltRounds = 12;

console.log('Generating hash for password:', password);

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    return;
  }

  console.log('--- YOUR NEW HASH (COPY THIS) ---');
  console.log(hash);
  console.log('-----------------------------------');
});