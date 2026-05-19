<?php
// save_enquete.php
header('Content-Type: application/json');

// Configuration CORS
$allowed_origins = ['http://localhost', 'http://localhost:3000', 'http://127.0.0.1', 'http://127.0.0.1:3000'];
if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins)) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
} else {
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Max-Age: 86400');

// Gérer les requêtes OPTIONS (pré-vol)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Désactiver l'affichage des erreurs en production
ini_set('display_errors', 0);
error_reporting(E_ALL);

$response = ['success' => false, 'message' => ''];

try {
    // Récupérer les données POST
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        // Si ce n'est pas du JSON, essayer de récupérer les données POST normales
        $input = $_POST;
    }
    
    if (empty($input)) {
        throw new Exception('Aucune donnée reçue');
    }
    
    // Validation des données
    function validateSurveyData($data) {
        $errors = [];
        
        $required = ['nom', 'age', 'sexe', 'profession'];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                $errors[] = "Champ $field manquant";
            }
        }
        
        return $errors;
    }
    
    $errors = validateSurveyData($input);
    if (!empty($errors)) {
        throw new Exception(implode(', ', $errors));
    }
    
    // Ajouter timestamp et informations supplémentaires
    $input['date_soumission'] = date('Y-m-d H:i:s');
    $input['ip_address'] = $_SERVER['REMOTE_ADDR'];
    $input['user_agent'] = $_SERVER['HTTP_USER_AGENT'];
    
    // Chemin du dossier (en absolu pour plus de fiabilité)
    $uploadDir = __DIR__ . '/reponses/';
    
    // Créer le dossier de sauvegarde s'il n'existe pas
    if (!file_exists($uploadDir)) {
        if (!mkdir($uploadDir, 0755, true)) {
            throw new Exception('Impossible de créer le dossier de sauvegarde');
        }
    }
    
    // Test si le dossier est accessible en écriture
    if (!is_writable($uploadDir)) {
        // Tentative de correction des permissions
        chmod($uploadDir, 0755);
        if (!is_writable($uploadDir)) {
            throw new Exception('Le dossier reponses n\'est pas accessible en écriture');
        }
    }
    
    // 1. Sauvegarde dans un fichier JSON (journalier)
    $jsonFile = $uploadDir . 'reponses_enquete_' . date('Y-m-d') . '.json';
    $existingData = [];
    
    if (file_exists($jsonFile)) {
        $content = file_get_contents($jsonFile);
        $existingData = json_decode($content, true) ?: [];
    }
    
    $existingData[] = $input;
    
    if (file_put_contents($jsonFile, json_encode($existingData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) === false) {
        throw new Exception('Erreur lors de la sauvegarde JSON');
    }
    
    // 2. Sauvegarde dans un fichier CSV global (pour analyse)
    $csvFile = $uploadDir . 'reponses_enquete_complet.csv';
    $isNewFile = !file_exists($csvFile);
    
    $fp = fopen($csvFile, 'a');
    if (!$fp) {
        throw new Exception('Impossible d\'ouvrir le fichier CSV');
    }
    
    // Si nouveau fichier, ajouter les en-têtes
    if ($isNewFile) {
        fputcsv($fp, array_keys($input), ';');
    }
    
    // Écrire les données
    fputcsv($fp, $input, ';');
    fclose($fp);
    
    $response['success'] = true;
    $response['message'] = 'Données sauvegardées avec succès';
    $response['data'] = [
        'id' => $input['id_reponse'] ?? 'unknown',
        'date' => $input['date_soumission']
    ];
    
} catch (Exception $e) {
    $response['message'] = 'Erreur : ' . $e->getMessage();
    http_response_code(400);
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>