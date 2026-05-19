// src/components/CancelButton.js
'use client';

export default function CancelButton() {
  const handleConfirm = (e) => {
    const seguro = confirm("¿Seguro que quieres cancelar este viaje?");
    if (!seguro) {
      e.preventDefault(); // Cancela el envío del Server Action si dice que no
    }
  };

  return (
    <button 
      type="submit" 
      onClick={handleConfirm}
      className="text-red-400 hover:text-red-500 transition-colors"
    >
      Cancelar
    </button>
  );
}