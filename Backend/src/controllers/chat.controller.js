import 'dotenv/config';

import OpenAI from 'openai';

import Chat from '../models/chat.model.js';

import User from '../models/user.model.js';
import Upload from '../models/upload.model.js';

const client = new OpenAI();





export const createMessage = async (req,res)=>{
    try {
        
        const userId = req.user._id;
        const {uploadId} = req.params;

        const {message} = req.body;

        
        
        const user = await User.findById(userId);

       



        if(!userId){
            return res.status(400).json({
                success : false ,
                message : 'Not Authorized'
            })
        }

        if(!uploadId || !message){
            return res.status(400).json({
                success : false ,
                message : 'No uploadId or message'
            })
        }

         const uploads = await Upload.findById(uploadId).populate("invoiceId");

         const SYSTEM_PROMPT = `
            You are a customer service assistant for an invoice processing platform for a particular upload Id.
            Your task is to provide customer support for the invoice processing platform.
            You will have all the data about the invoice and the customer for that particular upload Id.
            Your responses should be short and to the point.
            You shoulld also be friendly and helpful.

            Here is the invoice data for the upload Id ${uploadId}:
            ${JSON.stringify(uploads)}

        `
       


        let chat = await Chat.findOne({
            userId,
            uploadId
        });

        if(!chat){
            chat= await Chat.create({
                userId,
                uploadId
            })
        }

        let messages = chat.messages || [];

        messages.push({
            role: 'user',
            content : message
        })


        
        const systemMessage = {
            role: "system",
            content: SYSTEM_PROMPT
        };

        let previousChats ;
        if (messages.length >50){
            previousChats  = messages.splice(-50);
        }
        previousChats = messages ;

        const finalMessages = [systemMessage, ...previousChats];

        const response2 = await client.chat.completions.create({
            model: 'gpt-4.1-mini',
            messages: finalMessages,
        }); 

        const refinedRes = response2.choices[0].message.content ; 
        messages.push({
            role : 'assistant',
            content : refinedRes
        })

        

        chat.messages = messages;
        await chat.save();

        return res.status(200).json({
            success: true , 
            message : 'Received response successfully',
            response: refinedRes , 
            messages ,
            chat

        })



        
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: 'Internal error while chatting'
        })
        
    }
}

export const getChats = async (req,res)=>{
    try {
         const userId = req.user._id;
        const {uploadId} = req.params;
         if(!userId){
            return res.status(400).json({
                success : false ,
                message : 'Not Authorized'
            })
        }

        if(!uploadId ){
            return res.status(400).json({
                success : false ,
                message : 'No uploadId '
            })
        }

        const chats = await Chat.find({
            userId,
            uploadId
        });
        if(!chats){
            return res.status(200).json({
                success: true , 
                chats,
                message : "No message in chat"
            })
        }

         return res.status(200).json({
                success: true , 
                chats,
                message : "Messages fetched"
            })


        
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false ,
            message : "Internal error while fetching chats"
        })
        
        
    }
}