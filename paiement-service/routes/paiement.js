// routes/paiement.js — les routes de l'API paiement.
// Amendes de retard (5 MAD par jour) et paiements de ces amendes.

const express = require('express');
const router = express.Router();
const db = require('../data/paiement');

// Adresse du service qu'on appelle en HTTP.
const EMPRUNTS_URL = 'http://localhost:4001';
const TARIF_PAR_JOUR = 5;

function aujourdhui() {
  return new Date().toISOString().slice(0, 10);
}

function joursEntre(dateDebut, dateFin) {
  const debut = new Date(dateDebut);
  debut.setHours(0, 0, 0, 0);
  const fin = new Date(dateFin);
  fin.setHours(0, 0, 0, 0);
  return Math.round((fin - debut) / (24 * 60 * 60 * 1000));
}

// GET /paiement/amendes — lister toutes les amendes.
router.get('/amendes', (req, res) => {
  res.json(db.amendes);
});

// GET /paiement/amendes/:id — afficher une seule amende.
router.get('/amendes/:id', (req, res) => {
  const amende = db.amendes.find(a => a.id === parseInt(req.params.id));
  if (!amende) {
    return res.status(404).json({ erreur: 'Amende introuvable' });
  }
  res.json(amende);
});

// POST /paiement/amendes — calculer et créer l'amende d'un emprunt.
// Le client envoie { empruntId }.
// async : la route attend la réponse d'emprunts-service (await + fetch).
router.post('/amendes', async (req, res) => {
  try {
    const { empruntId } = req.body;

    // 1. Récupérer l'emprunt (appel HTTP vers emprunts-service, port 4001).
    const reponse = await fetch(`${EMPRUNTS_URL}/emprunts/${empruntId}`);
    // reponse.ok est faux quand le service répond 404 : l'emprunt n'existe pas.
    if (!reponse.ok) {
      return res.status(404).json({ erreur: 'Emprunt introuvable' });
    }
    // .json() : on transforme la réponse HTTP en objet JavaScript.
    const emprunt = await reponse.json();

    // 2. Refuser de créer deux fois une amende pour le même emprunt.
    const dejaCreee = db.amendes.find(a => a.empruntId === emprunt.id && !a.payee);
    if (dejaCreee) {
      return res.status(400).json({ erreur: 'Amende déjà créée pour cet emprunt' });
    }

    // 3. Calculer les jours de retard.
    // Si le livre est rendu, on compare la vraie date de retour avec la date limite.Sinon, on compare aujourd'hui avec la date limite.
    const dateReference = emprunt.rendu ? emprunt.dateRetourEffectif : aujourdhui();
    // Math.max(0, ...) : si le livre n'est pas en retard, le nombre de jours est 0, jamais négatif.
    const joursRetard = Math.max(0, joursEntre(emprunt.dateRetour, dateReference));
    const montant = joursRetard * TARIF_PAR_JOUR;

    // 4. Créer l'amende.
    const nouvelleAmende = {
      id: db.prochainAmendeId++,
      empruntId: emprunt.id,
      adherentId: emprunt.adherentId,
      joursRetard,
      montant,
      payee: false,
      dateCreation: aujourdhui()
    };
    db.amendes.push(nouvelleAmende);

    res.status(201).json(nouvelleAmende);
  } catch (err) {
    console.error(err.message);
    res.status(503).json({ erreur: 'Service indisponible' });
  }
});

// GET /paiement/paiements — lister tous les paiements.
router.get('/paiements', (req, res) => {
  res.json(db.paiements);
});

// GET /paiement/paiements/:id — afficher un seul paiement.
router.get('/paiements/:id', (req, res) => {
  const paiement = db.paiements.find(p => p.id === parseInt(req.params.id));
  if (!paiement) {
    return res.status(404).json({ erreur: 'Paiement introuvable' });
  }
  res.json(paiement);
});

// POST /paiement/paiements — payer une amende.
// Le client envoie { amendeId } et, s'il veut, { montant } (par défaut, le montant de l'amende).
router.post('/paiements', (req, res) => {
  const { amendeId, montant } = req.body;
  const amende = db.amendes.find(a => a.id === parseInt(amendeId));
  if (!amende) {
    return res.status(404).json({ erreur: 'Amende introuvable' });
  }
  if (amende.payee) {
    return res.status(400).json({ erreur: 'Amende déjà payée' });
  }
  // On crée le paiement. montant || amende.montant : si aucun montant n'est envoyé, on paie l'amende entière.
  const nouveauPaiement = {
    id: db.prochainPaiementId++,
    amendeId: amende.id,
    montant: montant || amende.montant,
    datePaiement: aujourdhui()
  };
  db.paiements.push(nouveauPaiement);
  amende.payee = true;
  res.status(201).json(nouveauPaiement);
});

module.exports = router;