// src/app/components/DeleteBookingButton.js
'use client';

export default function DeleteBookingButton() {
  const handleConfirm = (e) => {
    const seguro = confirm("¿Proceder con la cancelación forzosa de esta reserva?");
    if (!seguro) {
      e.preventDefault(); // Cancela el Server Action si el admin se arrepiente
    }
  };

  return (
    <button 
      type="submit" 
      onClick={handleConfirm}
      className="text-red-500 hover:text-red-400 transition-colors"
    >
      Forzar Baja
    </button>
  );
}