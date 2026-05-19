<?php
// test-admin.php
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Test Admin - Diagnostic</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; max-width: 1200px; margin: 0 auto; }
        pre { background: #f4f4f4; padding: 15px; border-radius: 8px; overflow: auto; }
        .success { color: green; font-weight: bold; }
        .error { color: red; font-weight: bold; }
        .warning { color: orange; font-weight: bold; }
        .box { border: 1px solid #ddd; padding: 20px; margin: 20px 0; border-radius: 8px; }
        button { padding: 10px 20px; background: #4361ee; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #3a56d4; }
    </style>
</head>
<body>
    <h1>🔍 Diagnostic du système d'enquête</h1>
    
    <div class="box">
        <h2>📁 Étape 1 : Vérification du dossier</h2>
        <?php
        $uploadDir = __DIR__ . '/reponses/';
        echo "<p><strong>Chemin :</strong> $uploadDir</p>";
        
        if (file_exists($uploadDir)) {
            echo "<p class='success'>✅ Le dossier reponses/ existe</p>";
            
            if (is_writable($uploadDir)) {
                echo "<p class='success'>✅ Le dossier est accessible en écriture</p>";
            } else {
                echo "<p class='error'>❌ Le dossier n'est PAS accessible en écriture</p>";
            }
            
            // Compter les fichiers JSON
            $files = glob($uploadDir . '*.json');
            echo "<p><strong>Fichiers JSON trouvés :</strong> " . count($files) . "</p>";
            
            if (count($files) > 0) {
                echo "<ul>";
                foreach ($files as $file) {
                    $size = filesize($file);
                    $modified = date('Y-m-d H:i:s', filemtime($file));
                    echo "<li>" . basename($file) . " - " . $size . " octets - modifié le $modified</li>";
                }
                echo "</ul>";
            }
        } else {
            echo "<p class='error'>❌ Le dossier reponses/ n'existe pas</p>";
        }
        ?>
    </div>
    
    <div class="box">
        <h2>🌐 Étape 2 : Test de admin-get-data.php</h2>
        <button onclick="testAdminGet()">Tester admin-get-data.php</button>
        <div id="adminGetResult" style="margin-top: 20px;"></div>
    </div>
    
    <div class="box">
        <h2>📊 Étape 3 : Contenu du dossier reponses/</h2>
        <button onclick="checkResponses()">Vérifier les réponses</button>
        <div id="responsesResult" style="margin-top: 20px;"></div>
    </div>
    
    <script>
        async function testAdminGet() {
            const resultDiv = document.getElementById('adminGetResult');
            resultDiv.innerHTML = '<p>Chargement...</p>';
            
            try {
                const response = await fetch('admin-get-data.php');
                const text = await response.text();
                
                resultDiv.innerHTML = `
                    <p class="success">✅ Réponse reçue (status: ${response.status})</p>
                    <pre>${escapeHtml(text)}</pre>
                `;
                
                // Essayer de parser le JSON
                try {
                    const data = JSON.parse(text);
                    resultDiv.innerHTML += `
                        <p class="success">✅ JSON valide !</p>
                        <p><strong>Nombre de réponses :</strong> ${data.data ? data.data.length : 0}</p>
                    `;
                } catch (e) {
                    resultDiv.innerHTML += `<p class="error">❌ La réponse n'est pas du JSON valide</p>`;
                }
            } catch (error) {
                resultDiv.innerHTML = `<p class="error">❌ Erreur: ${error.message}</p>`;
            }
        }
        
        async function checkResponses() {
            const resultDiv = document.getElementById('responsesResult');
            resultDiv.innerHTML = '<p>Chargement...</p>';
            
            try {
                const response = await fetch('admin-get-data.php');
                const data = await response.json();
                
                if (data.success) {
                    if (data.data && data.data.length > 0) {
                        let html = `<p class="success">✅ ${data.data.length} réponse(s) trouvée(s) !</p>`;
                        html += '<pre>' + escapeHtml(JSON.stringify(data.data, null, 2)) + '</pre>';
                        resultDiv.innerHTML = html;
                    } else {
                        resultDiv.innerHTML = `<p class="warning">⚠️ Aucune réponse trouvée</p>`;
                    }
                } else {
                    resultDiv.innerHTML = `<p class="error">❌ Erreur: ${data.message}</p>`;
                }
            } catch (error) {
                resultDiv.innerHTML = `<p class="error">❌ Erreur: ${error.message}</p>`;
            }
        }
        
        function escapeHtml(unsafe) {
            return unsafe
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }
    </script>
</body>
</html>