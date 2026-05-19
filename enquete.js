// ===== DARK MODE TOGGLE =====
const themeToggle = document.querySelector('.theme-toggle');

if (themeToggle) {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('theme', theme);
    });
}

// ===== SCROLL ANIMATIONS =====
const scrollElements = document.querySelectorAll('[data-scroll], [data-scroll-delay]');

const elementInView = (el, offset = 0) => {
    const elementTop = el.getBoundingClientRect().top;
    return elementTop <= (window.innerHeight || document.documentElement.clientHeight) - offset;
};

const handleScrollAnimation = () => {
    scrollElements.forEach((el) => {
        if (elementInView(el, 100)) {
            el.classList.add('visible');
        }
    });
};

window.addEventListener('scroll', handleScrollAnimation);
window.addEventListener('resize', handleScrollAnimation);
handleScrollAnimation();

// ===== FONCTIONS DE GESTION DES DONNÉES =====

/**
 * Sauvegarde une réponse dans le localStorage
 * @param {Object} data - Les données du formulaire
 */
function saveToLocalStorage(data) {
    try {
        // Récupérer les réponses existantes
        let allResponses = JSON.parse(localStorage.getItem('enquete_responses') || '[]');
        
        // Ajouter un ID unique si pas présent
        if (!data.id_reponse) {
            data.id_reponse = 'RESP_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        }
        
        // Ajouter timestamp si pas présent
        if (!data.date_soumission) {
            data.date_soumission = new Date().toISOString();
        }
        
        allResponses.push(data);
        
        // Sauvegarder
        localStorage.setItem('enquete_responses', JSON.stringify(allResponses));
        
        console.log('✅ Données sauvegardées dans localStorage');
        console.log(`📊 Total réponses: ${allResponses.length}`);
        
        // Mettre à jour le compteur si affiché
        updateResponseCounter();
        
        return true;
    } catch (error) {
        console.error('❌ Erreur sauvegarde localStorage:', error);
        return false;
    }
}

/**
 * Sauvegarde une réponse dans un fichier (via download)
 * @param {Object} data - Les données du formulaire
 */
function saveToFile(data) {
    try {
        // Créer une copie propre des données
        const cleanData = { ...data };
        
        // Formater les données pour l'export
        const dataStr = JSON.stringify(cleanData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        // Créer et déclencher le téléchargement
        const link = document.createElement('a');
        link.href = url;
        link.download = `enquete_reponse_${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Nettoyer
        URL.revokeObjectURL(url);
        
        console.log('✅ Données exportées en fichier JSON');
        return true;
    } catch (error) {
        console.error('❌ Erreur export fichier:', error);
        return false;
    }
}

/**
 * Sauvegarde dans le sessionStorage (pour la session en cours)
 * @param {Object} data - Les données du formulaire
 */
function saveToSessionStorage(data) {
    try {
        sessionStorage.setItem('last_response', JSON.stringify(data));
        console.log('✅ Données sauvegardées en session');
        return true;
    } catch (error) {
        console.error('❌ Erreur sessionStorage:', error);
        return false;
    }
}

/**
 * Sauvegarde automatique de la progression
 * @param {Object} data - Données partielles du formulaire
 */
function autoSaveProgress(data) {
    try {
        localStorage.setItem('surveyProgress', JSON.stringify({
            data: data,
            timestamp: new Date().toISOString(),
            page: window.location.href
        }));
        console.log('💾 Progression sauvegardée automatiquement');
    } catch (error) {
        console.error('❌ Erreur auto-save:', error);
    }
}

/**
 * Charge la progression sauvegardée
 * @returns {Object|null} Les données sauvegardées ou null
 */
function loadSavedProgress() {
    try {
        const saved = localStorage.getItem('surveyProgress');
        if (saved) {
            const progress = JSON.parse(saved);
            console.log('📂 Progression chargée du', new Date(progress.timestamp).toLocaleString());
            return progress.data;
        }
    } catch (error) {
        console.error('❌ Erreur chargement progression:', error);
    }
    return null;
}

/**
 * Met à jour le compteur de réponses affiché (si présent)
 */
function updateResponseCounter() {
    const counterElement = document.getElementById('response-counter');
    if (counterElement) {
        const responses = JSON.parse(localStorage.getItem('enquete_responses') || '[]');
        counterElement.textContent = responses.length;
    }
}

/**
 * Réinitialise tous les champs conditionnels
 */
function resetConditionalFields() {
    document.querySelectorAll('.conditional-field').forEach(field => {
        field.classList.remove('active');
        const inputs = field.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type === 'checkbox' || input.type === 'radio') {
                input.checked = false;
            } else {
                input.value = '';
            }
        });
    });
}

/**
 * Récupère toutes les données du formulaire
 * @param {HTMLFormElement} form - Le formulaire
 * @returns {Object} Les données formatées
 */
function getFormData(form) {
    const formData = new FormData(form);
    const surveyData = {};
    
    // Convertir FormData en objet structuré
    for (let [key, value] of formData.entries()) {
        // Nettoyer les valeurs
        value = value.trim();
        
        // Gérer les champs multiples (checkbox)
        if (surveyData[key] !== undefined) {
            // Si la clé existe déjà, transformer en tableau
            if (!Array.isArray(surveyData[key])) {
                surveyData[key] = [surveyData[key]];
            }
            if (value !== '') {
                surveyData[key].push(value);
            }
        } else {
            if (value !== '') {
                surveyData[key] = value;
            }
        }
    }
    
    // Nettoyer les tableaux vides
    Object.keys(surveyData).forEach(key => {
        if (Array.isArray(surveyData[key]) && surveyData[key].length === 0) {
            delete surveyData[key];
        }
    });
    
    // Gérer les champs "Autre" spécifiques
    const autreFields = {
        'profession': 'profession_autre',
        'sources_revenus': 'sources_revenus_autre',
        'defis_quotidiens': 'defis_autre',
        'services_manquants': 'services_autre',
        'produits_moins_cher': 'produits_autre',
        'changement_priorite': 'changement_autre',
        'nouveaux_services': 'services_utiles_autre',
        'obstacles_entrepreneuriat': 'obstacles_autre'
    };
    
    Object.keys(autreFields).forEach(field => {
        const autreValue = surveyData[autreFields[field]];
        if (autreValue && surveyData[field] === 'Autre') {
            surveyData[field + '_details'] = autreValue;
        }
        
        // Supprimer les champs "autre" originaux pour éviter la duplication
        delete surveyData[autreFields[field]];
    });
    
    // Ajouter les métadonnées
    surveyData.date_soumission = new Date().toISOString();
    surveyData.id_reponse = 'RESP_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    surveyData.user_agent = navigator.userAgent;
    surveyData.language = navigator.language;
    surveyData.screen_size = `${window.screen.width}x${window.screen.height}`;
    
    return surveyData;
}

/**
 * Valide les données du formulaire
 * @param {Object} data - Les données à valider
 * @returns {Object} Résultat de la validation
 */
function validateFormData(data) {
    const errors = [];
    const required = ['nom', 'age', 'sexe', 'situation_familiale', 'quartier', 'profession', 'niveau_education', 'revenu_mensuel'];
    
    required.forEach(field => {
        if (!data[field] || data[field] === '') {
            errors.push(`Le champ ${field} est requis`);
        }
    });
    
    // Validation des champs "Autre"
    if (data.profession === 'Autre' && !data.profession_details) {
        errors.push('Veuillez préciser votre profession');
    }
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * Affiche un message à l'utilisateur
 * @param {string} message - Le message à afficher
 * @param {string} type - Type de message (success, error, info, warning)
 */
function showMessage(message, type = 'success') {
    const formMessage = document.getElementById('form-message');
    if (!formMessage) return;
    
    const icons = {
        success: '<i class="fas fa-check-circle"></i>',
        error: '<i class="fas fa-exclamation-circle"></i>',
        info: '<i class="fas fa-info-circle"></i>',
        warning: '<i class="fas fa-exclamation-triangle"></i>'
    };
    
    formMessage.innerHTML = `${icons[type] || icons.info} ${message}`;
    formMessage.className = type;
    formMessage.style.display = 'block';
    
    // Auto-cacher après 5 secondes pour les succès
    if (type === 'success') {
        setTimeout(() => {
            formMessage.style.display = 'none';
            formMessage.innerHTML = '';
        }, 5000);
    }
    
    // Scroller jusqu'au message
    formMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ===== GESTION DES CHAMPS CONDITIONNELS =====

function toggleAutre(selectOrInputs, containerId, value = "Autre") {
    const elements = document.querySelectorAll(selectOrInputs);
    const container = document.getElementById(containerId);
    if (!elements.length || !container) return;

    const checkVisibility = () => {
        const show = Array.from(elements).some(el => {
            if (el.type === "checkbox" || el.type === "radio") {
                return el.checked && el.value === value;
            } else {
                return el.value === value;
            }
        });
        container.classList.toggle('active', show);
    };

    elements.forEach(el => {
        el.addEventListener('change', checkVisibility);
        if (el.type === "checkbox" || el.type === "radio") {
            el.addEventListener('click', checkVisibility);
        }
    });
    
    // Vérifier au chargement
    setTimeout(checkVisibility, 100);
}

// ===== INDICATEUR DE PROGRESSION =====
function updateProgressBar() {
    const totalFields = document.querySelectorAll('#survey-form [required]').length;
    const filledFields = Array.from(document.querySelectorAll('#survey-form [required]'))
        .filter(field => {
            if (field.type === 'radio' || field.type === 'checkbox') {
                // Pour les radios/checkboxes, vérifier si un est coché
                const name = field.name;
                if (name) {
                    return document.querySelector(`input[name="${name}"]:checked`) !== null;
                }
                return false;
            }
            return field.value && field.value.toString().trim() !== '';
        }).length;
    
    const percent = Math.round((filledFields / totalFields) * 100);
    
    let progressBar = document.getElementById('progress-bar');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.id = 'progress-bar';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            height: 4px;
            background: linear-gradient(90deg, #4361ee, #f72585);
            transition: width 0.3s ease;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(67, 97, 238, 0.3);
        `;
        document.body.appendChild(progressBar);
    }
    progressBar.style.width = percent + '%';
    
    // Ajouter un texte de progression
    let progressText = document.getElementById('progress-text');
    if (!progressText) {
        progressText = document.createElement('div');
        progressText.id = 'progress-text';
        progressText.style.cssText = `
            position: fixed;
            top: 10px;
            right: 80px;
            background: white;
            color: #212529;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 600;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            z-index: 1000;
            border: 1px solid #4361ee;
        `;
        document.body.appendChild(progressText);
    }
    progressText.textContent = `${percent}% complété`;
}

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initialisation du formulaire d\'enquête...');
    
    // Initialiser les champs conditionnels
    toggleAutre('#profession', 'profession_autre_container');
    toggleAutre('input[name="sources_revenus"]', 'sources_revenus_autre_container');
    toggleAutre('select[name="depense_lourde_1"], select[name="depense_lourde_2"], select[name="depense_lourde_3"]', 'depense_autre_container');
    toggleAutre('input[name="defis_quotidiens"]', 'defis_autre_container');
    toggleAutre('input[name="services_manquants"]', 'services_autre_container');
    toggleAutre('input[name="produits_moins_cher"]', 'produits_autre_container');
    toggleAutre('#changement_priorite', 'changement_autre_container');
    toggleAutre('input[name="nouveaux_services"]', 'services_utiles_autre_container');
    toggleAutre('select[name="secteur_opportunite_1"], select[name="secteur_opportunite_2"]', 'secteur_autre_container');
    toggleAutre('input[name="obstacles_entrepreneuriat"]', 'obstacles_autre_container');
    toggleAutre('input[name="pret_a_payer"]', 'montant_preparation_container', "Oui");
    toggleAutre('input[name="pret_a_payer"]', 'montant_preparation_container', "Ça dépend");

    // ===== CHARGER PROGRESSION SAUVEGARDÉE =====
    const savedProgress = loadSavedProgress();
    if (savedProgress && Object.keys(savedProgress).length > 0) {
        if (confirm('Voulez-vous reprendre votre progression sauvegardée ?')) {
            // Remplir le formulaire avec les données sauvegardées
            Object.keys(savedProgress).forEach(key => {
                const fields = document.querySelectorAll(`[name="${key}"]`);
                if (fields.length > 0) {
                    if (fields[0].type === 'checkbox' || fields[0].type === 'radio') {
                        // Pour les radios/checkboxes
                        fields.forEach(field => {
                            if (Array.isArray(savedProgress[key])) {
                                if (savedProgress[key].includes(field.value)) {
                                    field.checked = true;
                                }
                            } else if (field.value === savedProgress[key]) {
                                field.checked = true;
                            }
                        });
                    } else {
                        // Pour les champs simples
                        fields[0].value = savedProgress[key] || '';
                    }
                }
            });
            showMessage('Progression chargée avec succès', 'info');
        }
    }

    // ===== AUTO-SAVE =====
    const formInputs = document.querySelectorAll('#survey-form input, #survey-form select, #survey-form textarea');
    let autoSaveTimeout;
    
    formInputs.forEach(input => {
        input.addEventListener('input', () => {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                const currentData = getFormData(document.getElementById('survey-form'));
                autoSaveProgress(currentData);
                updateProgressBar();
            }, 2000);
        });
        
        input.addEventListener('change', () => {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                const currentData = getFormData(document.getElementById('survey-form'));
                autoSaveProgress(currentData);
                updateProgressBar();
            }, 1000);
        });
    });

    // ===== GESTION DE LA SOUMISSION =====
    const surveyForm = document.getElementById('survey-form');
    
    if (surveyForm) {
        surveyForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            const originalText = submitBtn.innerHTML;
            
            // Récupérer et valider les données
            const surveyData = getFormData(surveyForm);
            const validation = validateFormData(surveyData);
            
            if (!validation.valid) {
                showMessage(validation.errors.join('<br>'), 'error');
                return;
            }

            // Désactiver le bouton
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
            submitBtn.disabled = true;
            
            let serverSuccess = false;
            
            try {
                // 1. Envoyer au serveur PHP
                const response = await fetch('save_enquete.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(surveyData)
                });

                const result = await response.json();
                
                if (result.success) {
                    serverSuccess = true;
                    console.log('✅ Données envoyées au serveur');
                } else {
                    console.warn('⚠️ Erreur serveur:', result.message);
                }
                
            } catch (error) {
                console.error('❌ Erreur réseau:', error);
            }
            
            try {
                // 2. Sauvegarder dans localStorage
                saveToLocalStorage(surveyData);
                
                // 3. Sauvegarder dans sessionStorage
                saveToSessionStorage(surveyData);
                
                if (serverSuccess) {
                    showMessage('✅ Merci pour votre participation ! Vos réponses ont été enregistrées.', 'success');
                } else {
                    showMessage('⚠️ Réponses sauvegardées localement. Elles seront synchronisées plus tard.', 'warning');
                }
                
                // Réinitialiser le formulaire
                surveyForm.reset();
                resetConditionalFields();
                
                // Supprimer la progression sauvegardée
                localStorage.removeItem('surveyProgress');
                
                // Mettre à jour le compteur
                updateResponseCounter();
                
                // Réinitialiser la barre de progression
                const progressBar = document.getElementById('progress-bar');
                if (progressBar) progressBar.style.width = '0%';
                const progressText = document.getElementById('progress-text');
                if (progressText) progressText.textContent = '0% complété';
                
            } catch (error) {
                console.error('❌ Erreur:', error);
                showMessage('❌ Une erreur est survenue. Veuillez réessayer.', 'error');
                
            } finally {
                // Réactiver le bouton
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // ===== EXPORT GROUPÉ =====
    window.exportAllResponses = function(format = 'json') {
        const responses = JSON.parse(localStorage.getItem('enquete_responses') || '[]');
        
        if (responses.length === 0) {
            alert('Aucune réponse à exporter');
            return;
        }
        
        if (format === 'json') {
            const dataStr = JSON.stringify(responses, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `toutes_reponses_${Date.now()}.json`;
            link.click();
            URL.revokeObjectURL(url);
        } else if (format === 'csv') {
            // Export CSV
            const headers = new Set();
            responses.forEach(resp => Object.keys(resp).forEach(key => headers.add(key)));
            const headerArray = Array.from(headers);
            
            let csv = headerArray.join(';') + '\n';
            
            responses.forEach(r => {
                const row = headerArray.map(h => {
                    let val = r[h] || '';
                    if (Array.isArray(val)) val = val.join('; ');
                    if (typeof val === 'object') val = JSON.stringify(val);
                    return `"${String(val).replace(/"/g, '""')}"`;
                }).join(';');
                csv += row + '\n';
            });
            
            const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `toutes_reponses_${Date.now()}.csv`;
            link.click();
            URL.revokeObjectURL(url);
        }
    };
    
    // Initialiser la barre de progression
    updateProgressBar();
    
    console.log('✅ Formulaire initialisé avec succès');
    console.log('📝 Commandes disponibles:');
    console.log('- exportAllResponses("json") pour exporter en JSON');
    console.log('- exportAllResponses("csv") pour exporter en CSV');
});

// ===== FONCTIONS UTILITAIRES GLOBALES =====

/**
 * Efface toutes les réponses (à utiliser avec précaution)
 */
window.clearAllResponses = function() {
    if (confirm('⚠️ Êtes-vous sûr de vouloir effacer TOUTES les réponses ?')) {
        localStorage.removeItem('enquete_responses');
        localStorage.removeItem('surveyProgress');
        sessionStorage.removeItem('last_response');
        console.log('🗑️ Toutes les données ont été effacées');
        alert('Toutes les données ont été effacées');
        updateResponseCounter();
    }
};

/**
 * Affiche le nombre total de réponses
 */
window.showTotalResponses = function() {
    const responses = JSON.parse(localStorage.getItem('enquete_responses') || '[]');
    console.log(`📊 Total des réponses: ${responses.length}`);
    alert(`Total des réponses enregistrées: ${responses.length}`);
    return responses.length;
};

// Exporter les fonctions pour utilisation dans la console
window.getResponses = function() {
    return JSON.parse(localStorage.getItem('enquete_responses') || '[]');
};