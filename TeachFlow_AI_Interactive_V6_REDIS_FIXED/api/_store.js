import { Redis } from "@upstash/redis";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const hasRedis = Boolean(url && token);
const redis = hasRedis ? new Redis({ url, token }) : null;
const memory = globalThis.__teachflowMemory || new Map();
globalThis.__teachflowMemory = memory;

export function storageInfo(){return {using:hasRedis?"Upstash Redis":"temporary memory fallback",hasRedis,hasUrl:Boolean(url),hasToken:Boolean(token)}}
export async function getJSON(key,fallback){ if(redis){ const v=await redis.get(key); return v ?? fallback; } return memory.has(key)?memory.get(key):fallback; }
export async function setJSON(key,value){ if(redis){ await redis.set(key,value); return; } memory.set(key,value); }
export async function delJSON(key){ if(redis){ await redis.del(key); return; } memory.delete(key); }
export async function listCourseCodes(){ const codes=await getJSON('teachflow:course_codes',[]); return Array.isArray(codes)?codes:[]; }
export async function addCourseCode(code){ const codes=await listCourseCodes(); if(!codes.includes(code)){ codes.unshift(code); await setJSON('teachflow:course_codes',codes); } }
export async function getCourse(code){ return await getJSON(`teachflow:course:${code}`,null); }
export async function setCourse(course){ await setJSON(`teachflow:course:${course.code}`,course); await addCourseCode(course.code); }
export async function getStudents(code){ const s=await getJSON(`teachflow:students:${code}`,[]); return Array.isArray(s)?s:[]; }
export async function setStudents(code,students){ await setJSON(`teachflow:students:${code}`,students); }
export async function getAnswers(code){ const a=await getJSON(`teachflow:answers:${code}`,{}); return a && typeof a==='object' ? a : {}; }
export async function setAnswers(code,answers){ await setJSON(`teachflow:answers:${code}`,answers); }
export function uid(prefix='id'){ return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,9)}`; }
export function makeCode(prefix='TF'){ return `${prefix}${Math.floor(1000+Math.random()*9000)}`; }