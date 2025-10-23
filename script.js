// Inicializar productos desde localStorage
let productos = JSON.parse(localStorage.getItem('productos')) || [];

// Clase para manejar productos
class ProductManager {
  static validateProduct(nombre, cantidad, precio) {
    const errors = [];
   
    if (!nombre) {
      errors.push("El nombre es obligatorio");
    }
   
    if (isNaN(cantidad) || cantidad <= 0) {
      errors.push("La cantidad debe ser un número mayor a 0");
    }
   
    if (isNaN(precio) || precio <= 0) {
      errors.push("El precio debe ser un número mayor a 0");
    }
   
    if (ProductManager.productExists(nombre)) {
      errors.push("Ya existe un producto con ese nombre");
    }
   
    return errors;
  }
 
  static productExists(nombre) {
    return productos.some(p => p.nombre.toLowerCase() === nombre.toLowerCase());
  }
 
  static addProduct(nombre, cantidad, precio, impuestos = precio * 0.16) {
    const id = Date.now(); // ID único basado en timestamp
    const producto = { id, nombre, cantidad, precio, impuestos };
    productos.push(producto);
    localStorage.setItem('productos', JSON.stringify(productos));
    return producto;
  }
 
  static removeProduct(id) {
    productos = productos.filter(p => p.id !== id);
    localStorage.setItem('productos', JSON.stringify(productos));
  }
 
  static clearAll() {
    productos = [];
    localStorage.removeItem('productos');
  }
}

// Funciones de UI
function showMessage(message, isError = false) {
  const mensajeError = document.getElementById('mensajeError');
  mensajeError.textContent = message;
  mensajeError.className = isError ? 'error' : 'success';
 
  // Limpiar mensaje después de 3 segundos
  setTimeout(() => {
    mensajeError.textContent = "";
  }, 3000);
}

document.getElementById('productForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const nombre = document.getElementById('nombre').value.trim();
  const cantidad = parseInt(document.getElementById('cantidad').value);
  const precio = parseFloat(document.getElementById('precio').value);

  const errors = ProductManager.validateProduct(nombre, cantidad, precio);
 
  if (errors.length > 0) {
    showMessage(errors.join(', '), true);
    return;
  }

  try {
   
    ProductManager.addProduct(nombre, cantidad, precio);
    showMessage("Producto guardado correctamente", false);
    this.reset();
    mostrarProductos(); // Actualizar tabla automáticamente
  } catch (error) {
    showMessage("Error al guardar el producto", true);
  }
});

function mostrarProductos() {
  const tabla = document.querySelector('#tablaProductos tbody');
  tabla.innerHTML = "";
 
  if (productos.length === 0) {
    const fila = document.createElement('tr');
    fila.innerHTML = '<td colspan="4" style="text-align: center; color: #666;">No hay productos registrados</td>';
    tabla.appendChild(fila);
    return;
  }

  productos.forEach(p => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${p.nombre}</td>
      <td>${p.cantidad}</td>
      <td>$${p.precio.toFixed(2)}</td>
      <td>${p.impuestos.toFixed(2)}</td>
      <td>
        <button onclick="eliminarProducto(${p.id})" class="btn-eliminar">
          🗑️ Eliminar
        </button>
      </td>
    `;
    tabla.appendChild(fila);
  });
 
  // Mostrar total
  const total = productos.reduce((sum, p) => sum + (p.cantidad * p.precio), 0);
  const filaTotal = document.createElement('tr');
  filaTotal.innerHTML = `
    <td colspan="2"><strong>Total:</strong></td>
    <td><strong>$${total.toFixed(2)}</strong></td>
    <td></td>
  `;
  filaTotal.style.backgroundColor = '#f0f0f0';
  tabla.appendChild(filaTotal);
}

function eliminarProducto(id) {
  if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
    ProductManager.removeProduct(id);
    mostrarProductos();
    showMessage("Producto eliminado correctamente", false);
  }
}

function limpiarTodos() {
  if (confirm('¿Estás seguro de que quieres eliminar TODOS los productos?')) {
    ProductManager.clearAll();
    mostrarProductos();
    showMessage("Todos los productos han sido eliminados", false);
  }
}

// Inicializar la tabla al cargar la página
document.addEventListener('DOMContentLoaded', function() {
  mostrarProductos();
});


//////////////////////////////////////////////////

function descargarArchivo() 
{
  if (productos.length === 0) {
    showMessage("No hay productos para descargar", true);
    return;
  }
 
  let contenido = "Nombre\tCantidad\tPrecio\tSubtotal\n";
  let totalGeneral = 0;
 
  productos.forEach(p => {
    const subtotal = p.cantidad * p.precio;
    totalGeneral += subtotal;
    contenido += `${p.nombre}\t${p.cantidad}\t$${p.precio.toFixed(2)}\t$${subtotal.toFixed(2)}\n`;
  });
 
  contenido += `\nTotal General:\t\t\t$${totalGeneral.toFixed(2)}`;
 
  const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = `productos_${new Date().toISOString().split('T')[0]}.txt`;
  enlace.click();
 
  showMessage("Archivo descargado correctamente", false);
}