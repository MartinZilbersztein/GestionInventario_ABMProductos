import { Images } from "../assets/images";
const {
  blackImagenHome,
  blackImagenDinero,
  blackImagenCarrito,
  blackImagenCategorias,
  blackImagenCliente,
  blackImagenUsuario,
  blackImagenPlantilla,
} = Images;
export const menu = [
  { label: "Inicio", href: "/", icon: blackImagenHome, active: true },
  { label: "Presupuestos", href: "/presupuestos", icon: blackImagenDinero, tabla: "pedidos" },
  { label: "Productos", href: "/productos", icon: blackImagenCarrito, tabla: "productos" },
  { label: "Clientes", href: "/clientes", icon: blackImagenCliente, tabla: "clientes" },
  { label: "Usuarios", href: "/usuarios", icon: blackImagenUsuario, tabla: "usuarios" },
  { label: "Plantilla", href: "/plantilla", icon: blackImagenPlantilla, tabla: "plantilla" },
  { label: "Categorías", href: "/categorias", icon: blackImagenCategorias, tabla: "categorias" },
  { label: "Atributos", href: "/atributos", icon: blackImagenCategorias, tabla: "atributos" },
  { label: "Opcionales", href: "/opcionales", icon: blackImagenCategorias, tabla: "opcionales" },
];
