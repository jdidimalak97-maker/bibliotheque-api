// data/comptes.js — les données du service, en mémoire.
// require : on importe bcryptjs, pour chiffrer le mot de passe du compte de départ.
// hashSync : la version synchrone de hash, utilisable directement ici.
const bcrypt = require('bcryptjs');

// comptes : le tableau des comptes. 
const db = {
  comptes: [
    // Compte de départ, pour tester 
    { id: 1, nom: 'Admin', email: 'admin@bibliotheque.ma', motDePasse: bcrypt.hashSync('admin123', 10), role: 'admin' }
  ],
  prochainId: 2
};

// module.exports : on partage cet objet avec les autres fichiers.
module.exports = db;