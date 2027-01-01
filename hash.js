const bcrypt = require("bcrypt");

const hash = bcrypt.hashSync("rainday123", 10);
console.log(hash);

console.log(bcrypt.compareSync("rainday123", hash));
console.log(bcrypt.compareSync("crazy123", hash));

console.time("cost 10");
bcrypt.hashSync("rainday123", 10);
console.timeEnd("cost 10");

console.time("cost 14");
bcrypt.hashSync("rainday123", 14);
console.timeEnd("cost 14");
