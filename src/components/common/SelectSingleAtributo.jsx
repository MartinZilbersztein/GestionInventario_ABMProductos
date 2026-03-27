import { Autocomplete, TextField, FormControl, FormLabel } from "@mui/material";

export default function SelectSingleAtributo({ label, atributos = [], value, onChange, custom=false }) {
  let opciones = Array.isArray(atributos)
    ? atributos.map((a) => ({ label: a.nombre, value: Number(a.id) }))
    : [];

  // Normalizar el value recibido
  const valorNormalizado =
    value === null || value === undefined
      ? null
      : typeof value === "object"
      ? Number(value.id ?? value.value)
      : Number(value);

  const valorSeleccionado = opciones.find((o) => o.value === valorNormalizado) || null;

  return (
    <FormControl fullWidth required>
      <FormLabel sx={{ mb: 1, fontWeight: 500 }}>{label}</FormLabel>

      <Autocomplete
        freeSolo={custom}
        disablePortal
        multiple={false}
        options={opciones}
        value={valorSeleccionado}
        onChange={(e, newValue) => {
          console.log(newValue)
          onChange(newValue ? (newValue.value || newValue) : null);
        }}
        onInputChange={custom ? (e, newValue) => {
          console.log(newValue)
          onChange(newValue ? (newValue.value || newValue) : null);
        } : () => true}
        getOptionLabel={(option) => option.label || ""}
        renderInput={(params) => (
          <TextField {...params} placeholder={`Selecciona ${label} ${custom ? "(o personalizado)" : ""}`} required />
        )}
        sx={{
          "& .MuiOutlinedInput-root": {
            backgroundColor: "white",
          },
        }}
        slotProps={{
          popper: {
            sx: { zIndex: 99999 },
          },
        }}
      />
    </FormControl>
  );
}
