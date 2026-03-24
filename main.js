import { api, favoris } from './modele.js';
import { vue } from './vue.js';

const elements = vue.getElements();
let joueurAfficheDansModal = null;
let timeoutAuto = null;
let idJoueurASupprimer = null;

const modalSuppr = document.getElementById('modal-suppression');
const nomJoueurSuppr = document.getElementById('nom-joueur-suppr');
const btnAnnulerSuppr = document.getElementById('btn-annuler-suppr');
const btnConfirmerSuppr = document.getElementById('btn-confirmer-suppr');

async function lancerRecherche(nomRecherche) {
    if (!nomRecherche.trim()) return;
    vue.gererChargement(true);
    const joueursTrouves = await api.chercherJoueurs(nomRecherche);
    vue.gererChargement(false);
    vue.afficherJoueurs(joueursTrouves, gererClicJoueur);
    mettreAjourAffichage();
}

function mettreAjourAffichage() {
    const texteSaisi = elements.input.value.trim();
    const joueurFav = favoris.trouverParNom(texteSaisi);
    vue.majEtoile(texteSaisi, !!joueurFav);
    vue.afficherFavoris(favoris.getListe(), gererClicJoueur, demanderSuppressionFavori, gererChangementPoste);
}

function gererClicJoueur(joueur) {
    joueurAfficheDansModal = joueur;
    const estFav = favoris.estFavori(joueur.idPlayer);
    vue.ouvrirModal(joueur, estFav);
}

function ajouterAu5Majeur(joueur) {
    const posteChoisi = elements.selectPoste.value;
    const listeActuelle = favoris.getListe();
    
    if (listeActuelle.length >= 5 && !favoris.estFavori(joueur.idPlayer)) {
        alert("🏀 Ton 5 Majeur est complet ! Supprime un joueur pour faire un changement.");
        return;
    }
    if (favoris.postePris(posteChoisi) && !favoris.estFavori(joueur.idPlayer)) {
        alert(`⚠️ Tu as déjà un ${posteChoisi} ! Choisis un autre poste.`);
        return;
    }
    if (!favoris.estFavori(joueur.idPlayer)) {
        favoris.ajouter(joueur, posteChoisi);
        elements.input.value = joueur.strPlayer;
        vue.fermerModal();
        mettreAjourAffichage();
        
        if (favoris.getListe().length === 5 && typeof confetti !== 'undefined') {
            confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }, colors: ['#FF5722', '#000000', '#FFFFFF'] });
        }
    }
}

function demanderSuppressionFavori(idJoueur) {
    idJoueurASupprimer = idJoueur;
    const joueur = favoris.getListe().find(j => j.idPlayer === idJoueur);
    if (joueur) {
        nomJoueurSuppr.textContent = joueur.strPlayer;
        modalSuppr.style.display = 'flex';
    }
}

function gererChangementPoste(idJoueur, nouveauPoste) {
    favoris.changerPoste(idJoueur, nouveauPoste);
    mettreAjourAffichage();
}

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

elements.btnSearch.addEventListener('click', () => lancerRecherche(elements.input.value));

elements.input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') lancerRecherche(elements.input.value);
});

elements.input.addEventListener('input', (e) => {
    mettreAjourAffichage();
    const texte = e.target.value.trim();
    clearTimeout(timeoutAuto);
    if (texte.length >= 3) {
        timeoutAuto = setTimeout(async () => {
            const suggestions = await api.chercherJoueurs(texte);
            vue.majSuggestions(suggestions);
        }, 500);
    }
});

elements.btnFav.addEventListener('click', async () => {
    const nom = elements.input.value.trim();
    if (!nom) return;
    const joueurFav = favoris.trouverParNom(nom);
    if (joueurFav) {
        demanderSuppressionFavori(joueurFav.idPlayer);
    } else {
        const joueurs = await api.chercherJoueurs(nom);
        if (joueurs.length > 0) gererClicJoueur(joueurs[0]);
        else alert("Joueur introuvable !");
    }
});

elements.btnFermerModal.addEventListener('click', () => vue.fermerModal());

elements.modal.addEventListener('click', (e) => {
    if (e.target === elements.modal) vue.fermerModal();
});

elements.btnAddMajeur.addEventListener('click', () => {
    if (joueurAfficheDansModal) ajouterAu5Majeur(joueurAfficheDansModal);
});

mettreAjourAffichage();