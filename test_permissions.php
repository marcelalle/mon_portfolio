<?php
// test_permissions.php
$dossier = 'reponses';

if (!file_exists($dossier)) {
    mkdir($dossier, 0777, true);
    echo "✅ Dossier 'reponses' créé avec succès<br>";
}

if (is_writable($dossier)) {
    echo "✅ Le dossier est accessible en écriture<br>";
    
    // Test d'écriture
    $testFile = $dossier . '/test.txt';
    if (file_put_contents($testFile, 'Test d\'écriture réussi')) {
        echo "✅ Test d'écriture réussi<br>";
        unlink($testFile); // Supprimer le fichier test
        echo "✅ Fichier test supprimé<br>";
    } else {
        echo "❌ Impossible d'écrire dans le dossier<br>";
    }
} else {
    echo "❌ Le dossier n'est PAS accessible en écriture<br>";
    echo "👉 Solution : Faites clic droit sur le dossier 'reponses' → Propriétés → Sécurité → Donner les droits d'écriture à 'Tout le monde' (temporairement pour le test)";
}
?>