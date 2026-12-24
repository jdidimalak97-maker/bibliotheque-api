//routes/emprunts.js - les routes de l'API emprunts
//chaque route = une methode HTTP + une URL +une action

const express = require('express');
const router = express.Router();
const db = require('../data/emprunts');

//Adresse des services qu'on appelle en HTTP
const LIVRES_URL = 'http://localhost:4000';
const ADHERENTS_URL = 'http://localhost:4003';

//Fonction utilitaire: la date du jour au format "2026-12-05"
function aujourdhui(){
    return new Date().toISOString().slice(0, 10);
}
//Fonction utilitaire: une date dans 14jours, au format "2026-12-19"
//c'est la duree d'un emprunt: 14jours
function dans14Jours(){
    const date = new Date(Date.now() + 14*24*60*60*1000);
    return date.toISOString().slice(0, 10)
}

//GET /emprunts/:id - afficher un seul emprunt
// :id est un parametre de l'URL
router.get('/:id', (req, res) => {
    const emprunt = db.emprunts.find(e => e.id === parseInt(req.params.id));
    if (!emprunt){
        return res.status(404).json({ erreur: 'Emprunt introuvable'})
    }
    res.json(emprunt)
});


//POST /emprunts - creer un emprunt
// async: la route attend les reponses des autres services
router.post('/', async(req, res) => {
    try{
        //on recupere les deux id envoyes par le client dans le json
        const { livreId, adherentId } = req.body;
        //1.verifier que l'adherent existe, await: on attend la reponse avant de continuer
        const reponseAdherent = await fetch(`${ADHERENTS_URL}/adherents/${adherentId}`);
        if(!reponseAdherent.ok){
            return res.status(404).json({ erreur: 'Adherent introuvable'})
        }

        //2.verifier que le livre existe et disponible (appel HTTP vers livres-service)
        const reponseLivre = await fetch(`${LIVRES_URL}/livres/${livreId}`);
        if(!reponseLivre.ok){
            return res.status(404).json({ erreur: 'Livre introuvable'})
        }
        const livre = await reponseLivre.json()
        if (!livre.disponible){
            return res.status(400).json({ erreur: 'Livre indisponible'})
        }

        //3.creer l'emprunt
        const nouvelEmprunt = {
            id: db.prochainId++,
            livreId,
            adherentId,
            dateEmprunt: aujourdhui(),
            dateRetour: req.body.dateRetour || dans14Jours(),
            rendu: false,
            dateRetourEffectif: null
        };
        db.emprunts.push(nouvelEmprunt);

        //4.marquer le livre indisponible
        //PUT: on remplace le livre par le meme version
        await fetch(`${LIVRES_URL}/livres/${livreId}`, {
            method: 'PUT',
            headers:{ 'Content-Type' : 'application/json'},
            body: JSON.stringify({ ...livre, disponible: false})
        });
        res.status(201).json(nouvelEmprunt);
        }
        catch(err){
            console.error(err.message);
            res.status(503).json({ erreur: 'Service indisponible'})
        }
    });

    //PUT /emprunts/:id = remplacer un emprunt
    //on ecrase les champs avec les nouvelles valeurs dans req.body
    router.put('/:id', (req,res) => {
        const emprunt = db.emprunts.find(e => e.id === parseInt(req.params.id));
        if (!emprunt){
            return res.status(404).json({ erreur: 'Emprunt introuvable'})
        }
        emprunt.livreId = req.body.livreId;
        emprunt.adherentId = req.body.adherentId;
        emprunt.dateEmprunt = req.body.dateEmprunt;
        emprunt.dateRetour = req.body.dateRetour;
        emprunt.rendu = req.body.rendu;
        emprunt.dateRetourEffectif= req.body.dateRetourEffectif;
        res.json(emprunt)
    });

    //PUT /emprunts/:id/retour - rendre un livre
    //on marque l'emprunt comme rendu, et on remet le livre disponible
    router.put('/:id/retour', async (req, res) => {
        try{
            const emprunt = db.emprunts.find(e => e.id === parseInt(req.params.id))
            if(!emprunt){
                return res.status(404).json({ erreur: 'Emprunt introuvable'})
            }
            //un livre deja rendu ne peut pas etre rendu deux fois
            if (emprunt.rendu){
                return res.status(400).json({ erreur: 'Livre deja rendu'})
            }
            emprunt.rendu = true;
            emprunt.dateRetourEffectif = aujourdhui();

            //on remet le livre disponible
            //on recupere d'abord le livre, pour garder ses champs
            const reponseLivre = await fetch(`${LIVRES_URL}/livres/${emprunt.livreId}`);
            if (reponseLivre.ok){
                const livre = await reponseLivre.json();
                await fetch(`${LIVRES_URL}/livres/${emprunt.livreId}`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({...livre, disponible:true})
                });
            }
            res.json(emprunt);
        }
        catch(err){
            console.error(err.message);
            res.status(503).json({ erreur: 'Service indisponible'})
        }
    });

    //DELETE /emprunts/:id - supprimer un emprunt
    router.delete('/:id', async (req,res) => {
        const index = db.emprunts.findIndex(e => e.id === parseInt(req.params.id));
        if (index === -1){
            return res.status(404).json({ erreur: 'Emprunt introuvable'})
        }
        const emprunt = db.emprunts[index];
        //si l'emprunt n'etait pas rendu, on libere le livre avant de supprimer l'emprunt
        //si livres-service ne reponds pas, on supprime quend meme l'emprunt
        if(!emprunt.rendu){
            try{
                const reponseLivre = await fetch(`${LIVRES_URL}/livres/${emprunt.livreId}`);
                if(reponseLivre.ok){
                    const livre = await reponseLivre.json();
                    await fetch (`${LIVRES_URL}/livres/${emprunt.livreId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json'},
                        body: JSON.stringify({...livre, disponible: true})
                    });
                }
            }
            catch(err){
                console.error(err.message)
            }
        }
        db.emprunts.splice(index,1);
        res.status(204).send();
    });

    //on partage le router avec server.js
    module.exports = router