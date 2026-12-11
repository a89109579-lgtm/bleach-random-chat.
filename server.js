const express=require("express");const http=require("http");const path=require("path");const {Server}=require("socket.io");
const app=express(),server=http.createServer(app),io=new Server(server);
app.use(express.static(path.join(__dirname,"public")));
const waiting=[],rooms=new Map();
io.on("connection",socket=>{
 socket.on("join",data=>{
  const types=Array.isArray(data?.types)?data.types.filter(x=>["드림","코스어","유사","작품중심"].includes(x)):[];
  if(!types.length)return;socket.data.types=types;
  const idx=waiting.findIndex(s=>s.connected&&s.data.types.some(t=>types.includes(t)));
  if(idx<0){waiting.push(socket);socket.emit("waiting");return}
  const other=waiting.splice(idx,1)[0],room="room-"+other.id+"-"+socket.id;
  socket.join(room);other.join(room);rooms.set(socket.id,{room,partner:other.id});rooms.set(other.id,{room,partner:socket.id});
  socket.emit("matched");other.emit("matched");
 });
 socket.on("message",text=>{const r=rooms.get(socket.id);if(r&&typeof text==="string"&&text.trim())socket.to(r.room).emit("message",text.trim().slice(0,1000))});
 socket.on("leave",()=>leave(socket));socket.on("disconnect",()=>leave(socket));
});
function leave(s){const i=waiting.findIndex(x=>x.id===s.id);if(i>=0)waiting.splice(i,1);const r=rooms.get(s.id);if(r){s.to(r.room).emit("partner-left");rooms.delete(r.partner);rooms.delete(s.id)}}
server.listen(process.env.PORT||3000,()=>console.log("Bleach chat server ready"));
