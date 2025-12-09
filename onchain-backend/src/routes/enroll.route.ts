import { Router } from "express";
import { registerAndEnrollUser } from "../fabric/enroll-user";



const enrollRouter = Router();


enrollRouter.post('/farmer' ,async (req ,res )=> {
    try {
        const { externalId } = req.body;
        if(!externalId) return res.status(400).json({error : "External Id is required"});

        await registerAndEnrollUser(externalId, 'farmer');
        res.json({ message : "Farmer Enrolled"})
    } catch (error) {
        res.status(500).json({ error : error });
    }
})

enrollRouter.post('/processor' ,async (req ,res )=> {
    try {
        const { externalId } = req.body;
        if(!externalId) return res.status(400).json({error : "External Id is required"});

        await registerAndEnrollUser(externalId, 'processor');
        res.json({ message : "Processor Enrolled"})
    } catch (error) {
        res.status(500).json({ error : error });
    }
})

export default enrollRouter;