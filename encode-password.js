// URL encode password for MongoDB connection string
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔐 MongoDB Password URL Encoder');
console.log('If your password contains special characters (@, :, /, ?, #, [, ], %), you need to encode it.');

rl.question('Enter your MongoDB password: ', (password) => {
  const encoded = encodeURIComponent(password);
  
  console.log('\n📝 Results:');
  console.log('Original:', password);
  console.log('URL Encoded:', encoded);
  
  console.log('\n📋 Use the encoded version in your connection string:');
  console.log(`mongodb+srv://yourusername:${encoded}@yourcluster.xxxxx.mongodb.net/localconnect?retryWrites=true&w=majority`);
  
  rl.close();
});
