import { test } from "node:test";
import assert from "node:assert/strict";
import { grayscalePixels } from "../app/photo.ts";
import { rating, ATTRS } from "../app/model.ts";
import { authConfigured, checkPassword, issueSession, verifySession, isAdmin, SESSION_SECONDS, sameOrigin } from "../lib/auth.ts";
process.env.ADMIN_PASSWORD="test-password-for-tests-only";
process.env.SESSION_SECRET="test-secret-for-tests-only-at-least-32-characters";
test("filtro grayscale preserva a transparência",()=>{
 const rgba=new Uint8ClampedArray([255,0,0,75,0,255,0,255,0,0,255,25,255,255,255,0]);
 assert.deepEqual([...grayscalePixels(rgba)],[54,54,54,75,182,182,182,255,18,18,18,25,255,255,255,0]);
});
test("atributos e fórmula de overall",()=>{
 assert.equal(ATTRS.length,6);assert.equal(ATTRS.flatMap(a=>a.questions).length,12);
 assert.equal(rating("ATA",[99,99,99,99,99,99]),99);
 assert.equal(rating("ZAG",[35,35,35,35,35,35]),35);
 assert.ok(rating("ATA",[80,99,80,80,35,80])>rating("ZAG",[80,99,80,80,35,80]));
});
test("sessão assinada, expiração e senha",()=>{
 const now=Date.now(),token=issueSession(now);
 assert.equal(authConfigured(),true);
 assert.equal(checkPassword(process.env.ADMIN_PASSWORD),true);
 assert.equal(checkPassword("senha errada"),false);
 assert.equal(verifySession(token,now),true);
 assert.equal(verifySession(token.slice(0,-3)+"abc",now),false);
 assert.equal(verifySession(token,now+SESSION_SECONDS*1000),false);
 assert.equal(isAdmin(new Request("https://example.com/api/arena",{headers:{cookie:"arena_admin="+token}})),true);
 assert.equal(isAdmin(new Request("https://example.com/api/arena")),false);
});
test("origem cruzada é rejeitada",()=>{
 assert.equal(sameOrigin(new Request("https://arena.example/api/arena",{headers:{origin:"https://other.example"}})),false);
 assert.equal(sameOrigin(new Request("https://arena.example/api/arena",{headers:{origin:"https://arena.example"}})),true);
});
