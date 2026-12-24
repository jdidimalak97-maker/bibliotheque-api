//routes/auth.js - les routes de l'API d'authentification
//Inscription, connexion, verification du token, profil et liste des comptes

//require: importe les librairies, express: pour creer les router
//jsonwebtoken: creation (sign) et verifier (verify) les tokens JWT
//bcryptjs: chiffrement des mots de passe (hash)
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

//Router : un mini-serveur qui regroupe les routes d'authentification
const router = express.Router();
//Importation des donnees partagees
const db = require('../data/comptes');

//SECRET : la cle qui signe les tokens JWT, On met une valeur par defaut
const SECRET = process.env.JWT_SECRET || 'secret-dev-bibliotheque'

//MiddleWares: des fonctions qui s'executent avant la route

//VerifierToken: verifie le token JWT . 401 si absent ou invalid 
//Token arrive dans le header Authorization "Bearer <token>"
function verifierToken(req, res, next){
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer')){
    return res.status(401).json({erreur: 'Token manquant'})
  }
  //on coupe "Bearer <token>" au niveau de l'espace, on garde le token
  const token = header.split('')[1];
  try{
    //jwt.verify: verifie la signature du token avec le SECRET
    //on range l'utilisateur decode dans req.utilisateur
    req.utilisateur = jwt.verify(token, SECRET);
    next()
  }
  catch(err){
    return res.status(401).json({erreur: 'Token invalide'})
  }
}

//VerifierRole: verifie le role. 403 si le role ne suffit pas
//...rolesAutorises: la liste des roles acceptes
//c'est la fonction qui renvoie un middleware: on l'appelle avec les roles voulus
function verifierRole(...roleAutorises){
  return (req, res, next) => {
    //includes: le role de l'utilisateur est-il dans la liste autorisee
    if (!rolesAutorises.includes(req.utilisateur.role)){
      return res.status(403).json({erreur: 'Accees interdit'})
    }
    next()
  }
}

//Routes publiques: inscription, connexion, verification

//POST /auth/inscription - creer un compte
router.post('/inscription', async (req, res) => {
  const {nom, email, motDePsse, role} = req.body;
  const existant = db.comptes.find(c=> c.email === email);
  if (existant) {
    return res.status(400).json({erreur: 'Email deja utilise'})
  }
  const motDePasseChiffre = await bcrypt.hash(motDePasse, 10)
  const compte ={
    id: db.prochainId++,
    nom,
    email,
    motDePasse: motDePasseChiffre,
    role: role || 'adherent'
  }
  db.comptes.push(compte);
  res.status(201).json({id: compte.id, nom:compte.nom, email: compte.email, role:compte.role})
});

//POST /auth/connexion - se connecter, recevoir un token JWT
router.post('/connexion', async(req,res) => {
  const {email, motDePasse} = req.body;
  //On cherche le compte avec cet email
  const compte = db.comptes.find(c => c.email === email)
  if (!compte) {
    return res.status(401).json({ erreur: 'Email ou mot de passe incorrect'})
  };
  //bcrypt.compare: on compare le mot de passe envoye 
  const ok = await bcrypt.compare(motDePasse, compte.motDePasse);
  if (!ok){
    return res.status(401).json({ erreur: 'Email ou mot de passe incorrect'});
  }
  //jwt.sign: on cree le token 
  const token = jwt.sign(
    {id: compte.id, email: compte.email, role: compte.role},
    SECRET, 
    { expiresIn : '1h'}
  );
  res.json({ token })
});

//GET /auth/verifier - verifier un token
//la route que le gateway appelle pour proteger les routes
router.get('/verifier', (req, res) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer')){
    return res.status(401).json({ erreur: 'Token manquant'});
  }
  const token = header.split('')[1]
  try{
    const utilisateur = jwt.verify(token, SECRET);
    res.json({ valide: true, utilisateur: {id: utilisateur.id, email:utilisateur.email, role:utilisateur.role}})
  }
  catch (err){
    return res.status(401).json({ erreur: 'Token invalide'})
  }
});

//Routes protegees : il faut un token valide (verifierToken)

//GET /auth/moi - voir son propre profil
//verifierToken s'execute avant la route: il remplit req.utilisateur, ou refuse avec 401
router.get('/moi', verifierToken, (req, res) => {
  const compte = db.comptes.find(c => c.id === req.utilisateur.id);
  if (!compte){
    return res.status(404).json({ erreur: 'Compte introuvable'})
  }
  //On renvoie le profil sans le mot de passe, meme chiffre
  res.json({ id: compte.id, nom: compte.nom, email: compte.email, role: compte.role})
});

//GET /auth/comptes - lister tous les comptes
//les middlewares s'executent dans l'ordre, avant la route: d'abord le token, puis le role
router.get('/comptes', verifierToken, verifierRole('admin'), (req, res) => {
  //on transforme chaque compte pour enlever le mot de passe chiffre
  const comptes = db.comptes.map(c => ({ id: c.id, nom: c.nom, email: c.email, role: c.role}))
  res.json(comptes)
});

//Partager le router avec server.js
module.exports = router;