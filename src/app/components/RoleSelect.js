'use client';

export default function RoleSelect({ defaultRole }) {
  return (
    <select 
      name="role" 
      defaultValue={defaultRole}
      onChange={(e) => e.target.form.requestSubmit()} // Envía el formulario automáticamente al cambiar de opción
      className="bg-zinc-800 border border-white/10 text-[10px] font-bold uppercase text-zinc-300 p-1 focus:outline-none"
    >
      <option value="USER">User</option>
      <option value="EDITOR">Editor</option>
      <option value="ADMIN">Admin</option>
    </select>
  );
}