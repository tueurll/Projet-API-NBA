import { api, favoris } from './modele.js';
import { vue } from './vue.js';

const elements = vue.getElements();
let joueurAfficheDansModal = null;
let timeoutAuto = null; // Utilisé pour éviter de spammer l'API quand on tape
let idJoueurASupprimer = null;

// Récupération des éléments pour la pop-up de suppression
const modalSuppr = document.getElementById('modal-suppression');
const nomJoueurSuppr = document.getElementById('nom-joueur-suppr');
const btnAnnulerSuppr = document.getElementById('btn-annuler-suppr');
const btnConfirmerSuppr = document.getElementById('btn-confirmer-suppr');

// Fonction qui lance la recherche globale
async function lancerRecherche(nomRecherche) {
    if (nomRecherche.trim() === '') return;
    
    vue.gererChargement(true);
    const joueursTrouves = await api.chercherJoueurs(nomRecherche);
    vue.gererChargement(false);
    
    vue.afficherJoueurs(joueursTrouves, gererClicJoueur);
    mettreAjourAffichage();
}

// Fonction qui met à jour toute la page 
function mettreAjourAffichage() {
    const texteSaisi = elements.input.value.trim();
    
    // On vérifie si le joueur tapé est dans nos favoris
    const joueurFav = favoris.trouverParNom(texteSaisi);
    let estFav = false;
    if (joueurFav) {
        estFav = true;
    }
    
    vue.majEtoile(texteSaisi, estFav);
    vue.afficherFavoris(favoris.getListe(), gererClicJoueur, demanderSuppressionFavori, gererChangementPoste);
}

// Quand on clique sur un joueur dans les résultats ou sur le terrain
function gererClicJoueur(joueur) {
    joueurAfficheDansModal = joueur;
    const estFav = favoris.estFavori(joueur.idPlayer);
    vue.ouvrirModal(joueur, estFav);
}

// Logique pour ajouter un joueur à l'équipe
function ajouterAu5Majeur(joueur) {
    const posteChoisi = elements.selectPoste.value;
    const listeActuelle = favoris.getListe();
    
    // On vérifie la limite de 5 joueurs
    if (listeActuelle.length >= 5 && !favoris.estFavori(joueur.idPlayer)) {
        alert("🏀 Ton 5 Majeur est complet ! Supprime un joueur pour faire un changement.");
        return;
    }

    // On vérifie si le poste n'est pas déjà pris par quelqu'un d'autre
    if (favoris.postePris(posteChoisi) && !favoris.estFavori(joueur.idPlayer)) {
        alert(`⚠️ Tu as déjà un ${posteChoisi} ! Choisis un autre poste.`);
        return;
    }

    // Si tout est bon, on l'ajoute
    if (!favoris.estFavori(joueur.idPlayer)) {
        favoris.ajouter(joueur, posteChoisi);
        elements.input.value = joueur.strPlayer; // On met son nom dans la barre
        vue.fermerModal();
        mettreAjourAffichage();
        
        // Si l'équipe est pleine, on lance les confettis 
        if (favoris.getListe().length === 5 && typeof confetti !== 'undefined') {
            confetti({ 
                particleCount: 200, 
                spread: 100, 
                origin: { y: 0.6 }, 
                colors: ['#FF5722', '#000000', '#FFFFFF'] 
            });
        }
    }
}

// Prépare la pop-up de suppression
function demanderSuppressionFavori(idJoueur) {
    idJoueurASupprimer = idJoueur;
    const listeActuelle = favoris.getListe();
    const joueur = listeActuelle.find(j => j.idPlayer === idJoueur);
    
    if (joueur) {
        nomJoueurSuppr.textContent = joueur.strPlayer;
        modalSuppr.style.display = 'flex';
    }
}

// Utilisé par le Drag & Drop
function gererChangementPoste(idJoueur, nouveauPoste) {
    favoris.changerPoste(idJoueur, nouveauPoste);
    mettreAjourAffichage();
}

// Boutons de la pop-up de suppression
btnAnnulerSuppr.addEventListener('click', () => {
    modalSuppr.style.display = 'none';
    idJoueurASupprimer = null;
});

btnConfirmerSuppr.addEventListener('click', () => {
    if (idJoueurASupprimer) {
        favoris.supprimer(idJoueurASupprimer);
        mettreAjourAffichage();
        modalSuppr.style.display = 'none';
        idJoueurASupprimer = null;
    }
});

// Recherche via le bouton ou la touche Entrée
elements.btnSearch.addEventListener('click', () => lancerRecherche(elements.input.value));
elements.input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') lancerRecherche(elements.input.value);
});

// Autocomplétion (quand on tape dans la barre)
elements.input.addEventListener('input', (e) => {
    mettreAjourAffichage();
    const texte = e.target.value.trim();
    
    // On annule le précédent timer si l'utilisateur tape vite
    clearTimeout(timeoutAuto);
    
    if (texte.length >= 3) {
        // On attend une demi-seconde avant d'appeler l'API
        timeoutAuto = setTimeout(async () => {
            const suggestions = await api.chercherJoueurs(texte);
            vue.majSuggestions(suggestions);
        }, 500);
    }
});

// Clic sur l'étoile à côté de la barre de recherche
elements.btnFav.addEventListener('click', async () => {
    const nom = elements.input.value.trim();
    if (nom === '') return;
    
    const joueurFav = favoris.trouverParNom(nom);
    if (joueurFav) {
        // S'il y est déjà, on le supprime
        demanderSuppressionFavori(joueurFav.idPlayer);
    } else {
        // Sinon, on le cherche pour l'ajouter
        const joueurs = await api.chercherJoueurs(nom);
        if (joueurs.length > 0) {
            gererClicJoueur(joueurs[0]); // On ouvre la vignette pour choisir son poste
        } else {
            alert("Joueur introuvable !");
        }
    }
});

// Fermeture de la vignette
elements.btnFermerModal.addEventListener('click', () => vue.fermerModal());
elements.modal.addEventListener('click', (e) => {
    // Ferme si on clique en dehors de la carte (sur le fond noir)
    if (e.target === elements.modal) vue.fermerModal();
});

// Bouton ajouter dans la vignette
elements.btnAddMajeur.addEventListener('click', () => {
    if (joueurAfficheDansModal) {
        ajouterAu5Majeur(joueurAfficheDansModal);
    }
});

mettreAjourAffichage();