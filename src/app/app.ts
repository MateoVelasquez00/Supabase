import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from './supabase.service';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App implements OnInit {
  productos: any[] = [];
  productosFiltrados: any[] = [];
  busquedaFinalizada: string = '';
  editando: boolean = false;
  productoIdSeleccionado: number | null = null;

  vistaActual: string = 'inicio';
  grafico: any;
  categorias: any[] = [];
  nuevaCategoria = { nombre: '' };
  editandoCategoria: boolean = false;
  categoriaIdSeleccionado: number | null = null;

  nuevoProducto = {
    nombre: '',
    precio: null,
    stock: null,
    categoria_id: null,
    estado: true
  };

  constructor(private supabaseService: SupabaseService) { }

  async ngOnInit() {
    await this.cargarCategorias();
    await this.cargarDatos();
    this.cambiarVista('inicio');
  }

  async cargarCategorias() {
    try {
      this.categorias = await this.supabaseService.getCategorias();

      console.log("Datos recibidos de categorías:", this.categorias);
      if (this.categorias && this.categorias.length > 0) {
        this.nuevoProducto.categoria_id = this.categorias[0].id;
      }
    } catch (error) {
      console.error('Hubo un error al cargar las categorias:', error)
    }
  }

  async cargarDatos() {
    try {
      this.productos = await this.supabaseService.getProductos();
      this.productosFiltrados = [...this.productos];
    } catch (error) {
      console.error('Hubo un error al cargar los productos:', error)
    }
  }

  filtrarProductos() {
    const finaliza = this.busquedaFinalizada.toLowerCase();

    this.productosFiltrados = this.productos.filter(prod => {
      const nombreCoincide = prod.nombre.toLowerCase().includes(finaliza);
      const categoriaCoincide = prod.Categorias?.nombre?.toLowerCase().includes(finaliza);

      return nombreCoincide || categoriaCoincide;
    });
  }

  async guardar() {
    if (!this.nuevoProducto.nombre || !this.nuevoProducto.precio || !this.nuevoProducto.categoria_id) {
      Swal.fire('Atención', 'Por favor complete todos los campos', 'warning');
      return;
    }

    try {
      if (this.editando && this.productoIdSeleccionado) {
        await this.supabaseService.actualizarProducto(this.productoIdSeleccionado, this.nuevoProducto);
        Swal.fire('Actualizado', 'El producto se modifico correctamente', 'success');
      } else {
        await this.supabaseService.crearProducto(this.nuevoProducto)
        Swal.fire('¡Guardado!', 'Producto creado exitosamente', 'success');
      }

      this.limpiarFormulario();
      await this.cargarDatos();

    } catch (error) {
      Swal.fire('Error', 'Hubo un problema con la base de datos', 'error');
    }
  }

  editar(prod: any) {
    this.editando = true;
    this.productoIdSeleccionado = prod.id;

    this.nuevoProducto = {
      nombre: prod.nombre,
      precio: prod.precio,
      stock: prod.stock,
      categoria_id: prod.categoria_id,
      estado: prod.estado
    };
  }

  async cambiarEstado(prod: any) {
    try {
      const nuevoEstado = !prod.estado;
      await this.supabaseService.actualizarProducto(prod.id, { estado: nuevoEstado });
      Swal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        icon: 'success',
        title: `Producto ${nuevoEstado ? 'Activado' : 'Desactivado'}`
      });

      await this.cargarDatos();
    } catch (error) {
      Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
    }
  }

  limpiarFormulario() {
    this.editando = false;
    this.productoIdSeleccionado = null;
    this.nuevoProducto = {
      nombre: '',
      precio: null,
      stock: null,
      categoria_id: this.categorias.length > 0 ? this.categorias[0].id : null,
      estado: true
    };
  }

  async eliminar(id: number) {
    const resultado = await Swal.fire({
      title: '¿Estás Seguro?',
      text: 'Esta accion no se puede revertir',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d32f2f',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Si, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      try {
        await this.supabaseService.eliminarProducto(id);
        Swal.fire('¡Eliminado!', 'El producto se elimino correctamente', 'success');
        await this.cargarDatos();
      } catch (error) {
        Swal.fire('Error', 'Hubo un problema al eliminar el producto', 'error');
      }
    }
  }

  async guardarCategoria() {
    if (!this.nuevoProducto.nombre) {
      Swal.fire('Atencion', 'El nombre de la categoria es obligatorio', 'warning');
      return;
    }

    try {
      if (this.editandoCategoria && this.categoriaIdSeleccionado) {
        await this.supabaseService.actualizarCategoria(this.categoriaIdSeleccionado, this.nuevaCategoria);
        Swal.fire('Actualizado', 'Categoria Modificada', 'success');
      } else {
        await this.supabaseService.crearCategoria(this.nuevaCategoria);
        Swal.fire('Guardado', 'Categoria creada con exito', 'success');
      }

      this.limpiarFormularioCategoria();
      await this.cargarCategorias();
    } catch (error) {
      Swal.fire('Error', 'Hubo un problema al guardar la categoria', 'error');
    }
  }

  editarCategoria(cat: any) {
    this.editandoCategoria = true;
    this.categoriaIdSeleccionado = cat.id;
    this.nuevaCategoria = { nombre: cat.nombre };
  }

  limpiarFormularioCategoria() {
    this.editandoCategoria = false;
    this.categoriaIdSeleccionado = null;
    this.nuevaCategoria = { nombre: '' };
  }

  async eliminarCategoria(id: number) {
    const resultado = await Swal.fire({
      title: '¿Estás Seguro?',
      text: 'Esta accion no se puede revertir',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d32f2f',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Si, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      try {
        await this.supabaseService.eliminarCategoria(id);
        Swal.fire('¡Eliminado!', 'La categoria se elimino correctamente', 'success');
        await this.cargarCategorias();
      } catch (error) {
        Swal.fire('Error', 'Hubo un problema al eliminar la categoria', 'error');
      }
    }
  }

  exportarExcel() {
    const datosParaExcel = this.productosFiltrados.map(p => ({
      'ID': p.id,
      'NOMBRE': p.nombre,
      'PRECIO': p.precio,
      'STOCK': p.stock,
      'CATEGORIA': p.Categorias?.nombre || 'Sin Categoria',
      'ESTADO': p.estado
    }));

    const hojaDeCalculo = XLSX.utils.json_to_sheet(datosParaExcel);
    const libroDeExcel = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libroDeExcel, hojaDeCalculo, 'Inventario');
    XLSX.writeFile(libroDeExcel, 'Reporte_Inventario_Supabase.xlsx');

    Swal.fire({
      toast: true, position: 'top-end', showConfirmButton: false, timer: 3000,
      icon: 'success', title: 'Excel descargado con éxito'
    });
  }

  cambiarVista(vista: string) {
    this.vistaActual = vista;

    if (vista === 'inicio') {
      setTimeout(() => this.generarGrafico(), 100);
    }
  }

  generarGrafico() {

    if (typeof document === 'undefined') return;

    if (this.grafico) {
      this.grafico.destroy();
    }

    const conteoPorCategoria: any = {};
    this.productos.forEach(p => {
      const nombreCategoria = p.Categorias?.nombre || 'Sin Categorias';
      conteoPorCategoria[nombreCategoria] = (conteoPorCategoria[nombreCategoria] || 0) + 1;
    });

    const ctx = document.getElementById('graficoCategorias') as HTMLCanvasElement;
    if (!ctx) return;

    this.grafico = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(conteoPorCategoria),
        datasets: [{
          label: 'Cantidad de Productos',
          data: Object.values(conteoPorCategoria),
          backgroundColor: ['#3ECF8E', '#f39c12', '#3498db', '#e74c3c', '#9b59b6', '#34495e'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });

  }
}
