import bcrypt from "bcrypt";

const password = "2022831036";

const hash = await bcrypt.hash(password, 10);

console.log(hash);