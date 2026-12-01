require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;
const secret = process.env.JWT_SECRET;
const User = mongoose.model('User', new mongoose.Schema({ name:{type:String,required:true,trim:true,maxlength:40}, email:{type:String,required:true,unique:true,lowercase:true,trim:true}, password:{type:String,required:true} },{timestamps:true}));
const Entry = mongoose.model('Entry', new mongoose.Schema({ userId:{type:mongoose.Schema.Types.ObjectId,required:true,index:true}, title:{type:String,required:true,trim:true,maxlength:80}, text:{type:String,required:true,trim:true,maxlength:2000} },{timestamps:true}));
const cookieOptions = { httpOnly:true, secure:process.env.NODE_ENV==='production', sameSite:'strict', path:'/', maxAge:86400000 };
const authLimit = rateLimit({ windowMs:900000, limit:10, message:{error:'Too many attempts. Please try again in 15 minutes.'} });
app.use(express.json({limit:'10kb'}));
app.use(cookieParser());
app.use((req,res,next)=>{if(req.path.startsWith('/api/'))res.setHeader('Cache-Control','no-store');next()});
app.use(express.static(path.join(__dirname,'public')));
function authenticate(req,res,next){try{const token=req.cookies.journal_token;if(!token)return res.status(401).json({error:'Please log in to continue.'});req.userId=jwt.verify(token,secret).sub;next()}catch{res.clearCookie('journal_token',cookieOptions);res.status(401).json({error:'Your session ended. Please log in again.'})}}
function issueCookie(user,res){res.cookie('journal_token',jwt.sign({sub:user._id.toString()},secret,{expiresIn:'1d'}),cookieOptions)}
const validEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
app.post('/api/auth/register',authLimit,async(req,res,next)=>{const name=typeof req.body.name==='string'?req.body.name.trim():'';const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';const password=typeof req.body.password==='string'?req.body.password:'';if(!name||name.length>40||!validEmail(email)||password.length<8||password.length>72)return res.status(400).json({error:'Enter a name, valid email, and password of 8–72 characters.'});try{const user=await User.create({name,email,password:await bcrypt.hash(password,12)});issueCookie(user,res);res.status(201).json({user:{name:user.name,email:user.email}})}catch(e){if(e.code===11000)return res.status(409).json({error:'An account with this email already exists.'});next(e)}});
app.post('/api/auth/login',authLimit,async(req,res,next)=>{const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';const password=typeof req.body.password==='string'?req.body.password:'';try{const user=await User.findOne({email}).select('+password');if(!user||!(await bcrypt.compare(password,user.password)))return res.status(401).json({error:'Email or password is incorrect.'});issueCookie(user,res);res.json({user:{name:user.name,email:user.email}})}catch(e){next(e)}});
app.post('/api/auth/logout',(req,res)=>{res.clearCookie('journal_token',cookieOptions);res.json({message:'Logged out.'})});
app.get('/api/auth/me',authenticate,async(req,res,next)=>{try{const user=await User.findById(req.userId).select('name email').lean();if(!user)return res.status(401).json({error:'Please log in to continue.'});res.json({user})}catch(e){next(e)}});
app.get('/api/entries',authenticate,async(req,res,next)=>{try{res.json(await Entry.find({userId:req.userId}).sort({createdAt:-1}).lean())}catch(e){next(e)}});
app.post('/api/entries',authenticate,async(req,res,next)=>{const title=typeof req.body.title==='string'?req.body.title.trim():'';const text=typeof req.body.text==='string'?req.body.text.trim():'';if(!title||title.length>80||!text||text.length>2000)return res.status(400).json({error:'Add a title (up to 80 characters) and note (up to 2,000).'});try{res.status(201).json(await Entry.create({userId:req.userId,title,text}))}catch(e){next(e)}});
app.delete('/api/entries/:id',authenticate,async(req,res,next)=>{try{const entry=await Entry.findOneAndDelete({_id:req.params.id,userId:req.userId});if(!entry)return res.status(404).json({error:'Entry not found.'});res.status(204).end()}catch(e){next(e)}});
app.use((error,req,res,next)=>{if(res.headersSent)return next(error);if(error.name==='CastError')return res.status(400).json({error:'Invalid entry ID.'});if(error.type==='entity.parse.failed')return res.status(400).json({error:'Please send valid JSON.'});console.error(error.message);res.status(500).json({error:'Something went wrong. Please try again.'})});
async function start(){if(!process.env.MONGODB_URI)throw Error('Set MONGODB_URI in your .env file.');if(!secret||secret.length<32)throw Error('Set JWT_SECRET to a random secret of at least 32 characters.');await mongoose.connect(process.env.MONGODB_URI);app.listen(port,'0.0.0.0',()=>console.log(`Private journal running at http://localhost:${port}`))}
start().catch(e=>{console.error(e.message);process.exit(1)});
