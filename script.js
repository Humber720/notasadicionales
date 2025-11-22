document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("studentForm");
  const sendButton = document.getElementById("sendList");
  const loading = document.getElementById("loading"); // spinner
  const modal = document.getElementById("modal");
  const modalMensaje = document.getElementById("modal-mensaje");
  const cerrarModal = document.getElementById("cerrar-modal");
  const descargarPDF = document.getElementById("descargarPDF");

  const urlSheetBest = "https://api.sheetbest.com/sheets/5a1dfeda-546a-48c0-9e3b-840406417012";

  let lastData = null; // Guardar último dato enviado para PDF

  // ✅ Manejo del envío del formulario
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ciValue = document.getElementById("ci").value.trim();
    if (!ciValue) {
      alert("⚠️ Ingrese un número de Cédula válido.");
      return;
    }

    // Mostrar spinner
    loading.style.display = "flex";
    sendButton.disabled = true;
    sendButton.style.opacity = "0.6";

    try {
      // 1️⃣ Verificar si ya existe CI
      const checkResponse = await fetch(`${urlSheetBest}/ci/${ciValue}`);
      const existingData = await checkResponse.json();

      if (existingData.length > 0) {
        throw new Error("⚠️ Ya existe un registro con esta Cédula de Identidad.");
      }

      // 2️⃣ Preparar datos
      lastData = {
        ci: ciValue,
        nombre: document.getElementById("nombre").value.trim(),
        apellidos: document.getElementById("apellidos").value.trim(),
        curso: document.getElementById("curso").value,
        area: document.getElementById("area").value,
        maestro: document.getElementById("maestro").value,
        descripcion: document.getElementById("descripcion").value.trim(),
        fecha: new Date().toLocaleString("es-BO", { timeZone: "America/La_Paz" })
      };

      // 3️⃣ Enviar a Sheet.best
      const res = await fetch(urlSheetBest, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lastData)
      });

      if (!res.ok) throw new Error("❌ Error al conectar con Sheet.best");

      // ✅ Éxito
      modalMensaje.textContent = "✅ ¡Formulario enviado correctamente!";
      modal.style.display = "flex";
      descargarPDF.style.display = "inline-block";
      form.reset();

    } catch (error) {
      modalMensaje.textContent = error.message;
      modal.style.display = "flex";
      descargarPDF.style.display = "none";
    } finally {
      loading.style.display = "none";
      sendButton.disabled = false;
      sendButton.style.opacity = "1";
    }
  });

  // 📌 Descargar PDF mejorado
  descargarPDF.addEventListener("click", () => {
    if (!lastData) return;

    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      doc.setFontSize(14);
      doc.text("BANDA DE MÚSICA U.E.T.H.P. JUPAPINA", 20, 20);
      doc.setFontSize(11);
      doc.text("Formulario de Notas Adicionales", 20, 28);

      // Convertimos los datos en un array compatible con autoTable
      const tableBody = Object.entries(lastData).map(([key, value]) => {
        return [key, String(value).replace(/\n/g, " ")]; // evita saltos de línea
      });

      doc.autoTable({
        startY: 40,
        head: [["Campo", "Valor"]],
        body: tableBody,
        styles: { fontSize: 10, cellPadding: 3, overflow: 'linebreak' },
        headStyles: { fillColor: [41, 128, 185], textColor: [255, 255, 255] },
        columnStyles: { 1: { cellWidth: 'auto' } },
      });

      // Guardar PDF
      doc.save(`Notas_Adicionales_${lastData.ci}.pdf`);

    } catch (err) {
      alert("❌ Error al generar PDF: " + err.message);
      console.error(err);
    }
  });

  // 📌 Cerrar modal
  cerrarModal.addEventListener("click", () => {
    modal.style.display = "none";
  });
});


