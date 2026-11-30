import { Injectable } from "@angular/core";
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
    providedIn: 'root'
})

export class SupabaseService {

    private supabase: SupabaseClient;
    private supabaseUrl = 'https://wfokvzugklupmhszsraq.supabase.co';
    private supabaseKey = 'sb_publishable_MxaQQFpLOyPmXn6MUZnb3A_80F-w_3v';

    constructor() {
        this.supabase = createClient(this.supabaseUrl, this.supabaseKey);
    }

    async getProductos() {
        const { data, error } = await this.supabase
            .from('Productos')
            .select('*, Categorias(nombre)')
            .order('id', { ascending: true });

        if (error) {
            console.error('Error obtenido de los productos:', error);
            throw error;
        }
        return data;
    }

    async getCategorias() {
        const { data, error } = await this.supabase
            .from('Categorias')
            .select('*');

        if (error) {
            console.error('Error al cargar categorias:', error);
            throw error;
        }
        return data;
    }

    async crearProducto(producto: any) {
        const { data, error } = await this.supabase
            .from('Productos')
            .insert([producto]);

        if (error) {
            console.error('Error guardando el producto:', error);
            throw error;
        }
        return data;
    }

    async actualizarProducto(id: number, cambios: any) {
        const { data, error } = await this.supabase
            .from('Productos')
            .update(cambios)
            .eq('id', id);

        if (error) {
            console.error('Error al actualizar el producto:', error);
            throw error;
        }
        return data;
    }

    async eliminarProducto(id: number) {
        const { data, error } = await this.supabase
            .from('Productos')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error al eliminar el producto:', error);
            throw error;
        }
        return data;
    }

    async crearCategoria(categoria: any) {
        const { data, error } = await this.supabase
            .from('Categorias')
            .insert([categoria]);

        if (error) throw error;
        return data;
    }

    async actualizarCategoria(id: number, cambios: any) {
        const { data, error } = await this.supabase
            .from('Categorias')
            .update(cambios)
            .eq('id', id);

        if (error) throw error;
        return data;
    }

    async eliminarCategoria(id: number) {
        const { data, error } = await this.supabase
            .from('Categorias')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return data;
    }
}
