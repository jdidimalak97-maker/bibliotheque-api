//routes-notifications.js = les routes de l'API notifications
//Rappels de retour: on liste les emprunts en retard, et on enregistre les rappels envoyes

const express = require('express');
const router = express.Router();
const db = require('../data/rappels');

//Adresse du service qu'on appelle en HTTP
const EMPRUNTS_URL = 'http://localhost:4001';

function aujourdhui(){
    return new Date().toISOString().slice(0, 10)
}

//GET /notifications/rappels - lister les emprunts en retard
//On lit tous les emprunts, on garde ceux qui ne sont pas rendus et dont la date limite est depassee
//async: la route attend la reponse d'emprunts-service (await+fetch)
router.get('./rappels', async (req, res) => {
    try{
        //1.recuperer tous les emprunts
        const reponse = await fetch(`${EMPRUNTS_URL}/emprunts`);
        if(!reponse.ok){
            return res.status(503).json({ erreur: 'Service emprunts indisponible'});
        }
        //.json(): on transforme la reponse HTTP en objet Javascript
        const emprunts = await reponse.json()

        //2.Garder les emprunts en retard: pas rendus, et date limite depasse
        //filter: on garde seulement les emprunts qui respectent la condition
        const enRetard = emprunts.filter(e => !e.rendu && e.dateRetour < aujourdhui());

        //3.Pour chaque emprunt en retard, on calcule le nombre de jours en retard
        //map: on transforme chaque emprunt en un rappel (un nouvel objet)
        const rappels = enRetard.map(e => {
            const joursRetard = Math.round((new Date(aujourdhui()) - new Date(e.dateRetour)) / (24 * 60 * 60 *1000));
            return{
                empruntId: e.id,
                adherentId: e.adherentId,
                livreId: e.livreId,
                dateRetour: e.dateRetour,
                joursRetard
            };
        });
        res.json(rappels);
    }
    catch(err){
        console.error(err.message);
        res.status(503).json({ erreur: 'Service indisponible'})
    }
});

//GET /notifications/rappels/envoyes = lister les rappels deja envoyes
router.get('./rappels/envoys', (req, res) => {
    res.json(db.rappels)
});

//POST /notifications/rappels - envoyer un rappel
//envoyer: enregistrer le rappel et l'afficher dans le terminal
router.post('./rappels', (req, res) => {
  const { empruntId, message } = req.body;
  const nouveauRappel = {
    id: db.prochainId++,
    empruntId,
    message: message || 'Rappel : pensez à rendre votre livre à la bibliothèque.',
    dateEnvoi: aujourdhui(),
    envoye: true
  };
  db.rappels.push(nouveauRappel);
  console.log(`Rappel envoyé pour l'emprunt ${nouveauRappel.empruntId} : ${nouveauRappel.message}`);
  res.status(201).json(nouveauRappel);
});

// module.exports : on partage le router avec server.js.
module.exports = router;
