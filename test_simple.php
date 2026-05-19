<?php
echo "Test d'écriture...<br>";

$dossier = __DIR__ . '/reponses/';
echo "Chemin du dossier : " . $dossier . "<br>";

if (!file_exists($dossier)) {
    if (mkdir($dossier, 0755, true)) {
        echo "✅ Dossier créé avec succès<br>";
    } else {
        echo "❌ Impossible de créer le dossier<br>";
    }
} else {
    echo "✅ Le dossier existe déjà<br>";
}

if (is_writable($dossier)) {
    echo "✅ Le dossier est accessible en écriture<br>";
    
    $testFile = $dossier . 'test.txt';
    if (file_put_contents($testFile, 'Test réussi le ' . date('Y-m-d H:i:s'))) {
        echo "✅ Fichier créé avec succès<br>";
        echo "Contenu : " . file_get_contents($testFile) . "<br>";
        unlink($testFile);
        echo "✅ Fichier test supprimé<br>";
    } else {
        echo "❌ Impossible d'écrire le fichier<br>";
    }
} else {
    echo "❌ Le dossier n'est PAS accessible en écriture<br>";
}
?>