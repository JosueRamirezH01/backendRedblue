import type { Request, Response } from 'express';
import { AlertService } from '../services/alert.service';
import { createAlertSchema, updateAlertSchema, alertFiltersSchema } from '../types/alert';
import type { AuthRequest } from '../middleware/auth';

export class AlertController {
  async createAlert(req: AuthRequest, res: Response) {
    try {
      console.log(`[createAlert] Starting alert creation for user: ${req.authUser?.userId}`);
      const validatedData = createAlertSchema.parse(req.body);

      const alert = await AlertService.create({
        ...validatedData,
        createdBy: req.authUser!.userId,
      });

      res.status(201).json({
        message: 'Alerta creada exitosamente',
        alert,
      });
    } catch (error) {
      console.error(`[createAlert] Error:`, error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Error interno del servidor' });
      }
    }
  }

  async updateAlert(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      console.log(`[updateAlert] Starting alert update - ID: ${id}, User: ${req.authUser?.userId}`);
      const validatedData = updateAlertSchema.parse(req.body);
      console.log(`[updateAlert] Validated data:`, validatedData);
      
      const alert = await AlertService.update(id, req.authUser!.userId, validatedData);
      console.log(`[updateAlert] Update result:`, alert);
      
      if (!alert) {
        console.log(`[updateAlert] Alert not found - ID: ${id}`);
        return res.status(404).json({ message: 'Alerta no encontrada' });
      }

      res.json({
        message: 'Alerta actualizada exitosamente',
        alert,
      });
    } catch (error) {
      console.error(`[updateAlert] Error:`, error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Error interno del servidor' });
      }
    }
  }

  async deleteAlert(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      console.log(`[deleteAlert] Starting alert deletion - ID: ${id}, User: ${req.authUser?.userId}`);
      
      const alert = await AlertService.delete(id, req.authUser!.userId);
      console.log(`[deleteAlert] Deletion result:`, alert);
      
      if (!alert) {
        console.log(`[deleteAlert] Alert not found - ID: ${id}`);
        return res.status(404).json({ message: 'Alerta no encontrada' });
      }

      res.json({
        message: 'Alerta eliminada exitosamente',
        alert,
      });
    } catch (error) {
      console.error(`[deleteAlert] Error:`, error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Error interno del servidor' });
      }
    }
  }

  async getAlert(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`[getAlert] Fetching alert - ID: ${id}`);
      
      const alert = await AlertService.findById(id);
      console.log(`[getAlert] Fetch result:`, alert);
      
      if (!alert) {
        console.log(`[getAlert] Alert not found - ID: ${id}`);
        return res.status(404).json({ message: 'Alerta no encontrada' });
      }

      res.json(alert);
    } catch (error) {
      console.error(`[getAlert] Error:`, error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }

  async getAlerts(req: AuthRequest, res: Response) {
    try {
      console.log(`[getAlerts] Starting alerts fetch for user: ${req.authUser?.userId}`);
      console.log(`[getAlerts] Raw query params:`, req.query);
      console.log(`[getAlerts] Type filter value:`, req.query.type);
      console.log(`[getAlerts] Type filter is empty string:`, req.query.type === '');
      console.log(`[getAlerts] Type filter is undefined:`, req.query.type === undefined);
      
      // Create a clean copy of the query parameters
      const cleanQuery = { ...req.query };
      
      // If type is an empty string, remove it from the query
      if (cleanQuery.type === '') {
        console.log(`[getAlerts] Removing empty type filter`);
        delete cleanQuery.type;
      }
      
      const filters = alertFiltersSchema.parse({
        ...cleanQuery,
        page: Number(cleanQuery.page || 1),
        limit: Number(cleanQuery.limit || 10),
      });
      console.log(`[getAlerts] Parsed filters:`, filters);
      console.log(`[getAlerts] Parsed type filter:`, filters.type);
      
      const result = await AlertService.findAll(filters, req.authUser?.userId);
      console.log(`[getAlerts] Found ${result.data.length} alerts`);
      console.log(`[getAlerts] First alert type:`, result.data.length > 0 ? result.data[0].type : 'No alerts');
      
      res.json(result);
    } catch (error) {
      console.error(`[getAlerts] Error:`, error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Error interno del servidor' });
      }
    }
  }

  async updateAlertStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      console.log(`[updateAlertStatus] Updating alert status - ID: ${id}, Status: ${status}, User: ${req.authUser?.userId}`);
      
      // Validar que el status sea válido
      if (!status || !['active', 'archived'].includes(status)) {
        return res.status(400).json({ 
          message: 'Estado inválido. Debe ser "active" o "archived"' 
        });
      }

      const alert = await AlertService.updateStatus(id, req.authUser!.userId, status);
      
      if (!alert) {
        console.log(`[updateAlertStatus] Alert not found - ID: ${id}`);
        return res.status(404).json({ message: 'Alerta no encontrada' });
      }

      res.json({
        message: `Alerta ${status === 'archived' ? 'archivada' : 'activada'} exitosamente`,
        alert,
      });
    } catch (error) {
      console.error(`[updateAlertStatus] Error:`, error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Error interno del servidor' });
      }
    }
  }
} 