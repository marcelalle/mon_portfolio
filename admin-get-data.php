<?php
// admin-get-data.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

$response = ['success' => false, 'data' => [], 'message' => ''];

try {
    $uploadDir = __DIR__ . '/reponses/';
    $allResponses = [];
    
    // Vérifier si le dossier existe
    if (!file_exists($uploadDir)) {
        $response['message'] = 'Le dossier reponses/ n\'existe pas';
        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit;
    }
    
    // Lire tous les fichiers JSON du dossier reponses/
    $files = glob($uploadDir . 'reponses_enquete_*.json');
    
    if (empty($files)) {
        $response['success'] = true;
        $response['data'] = [];
        $response['message'] = 'Aucun fichier de réponse trouvé';
        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit;
    }
    
    foreach ($files as $file) {
        $content = file_get_contents($file);
        $data = json_decode($content, true);
        if (is_array($data)) {
            // Si le fichier contient plusieurs réponses
            $allResponses = array_merge($allResponses, $data);
        }
    }
    
    // Trier par date de soumission (plus récent d'abord)
    usort($allResponses, function($a, $b) {
        $dateA = isset($a['date_soumission']) ? strtotime($a['date_soumission']) : 0;
        $dateB = isset($b['date_soumission']) ? strtotime($b['date_soumission']) : 0;
        return $dateB - $dateA;
    });
    
    $response['success'] = true;
    $response['data'] = $allResponses;
    $response['message'] = count($allResponses) . ' réponses trouvées';
    
} catch (Exception $e) {
    $response['message'] = 'Erreur : ' . $e->getMessage();
    $response['data'] = [];
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>