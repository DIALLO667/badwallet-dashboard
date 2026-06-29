import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const serverMsg: string = err.error?.message ?? err.error?.error ?? '';
      switch (err.status) {
        case 400:
          toast.warning(serverMsg || 'Requête invalide (400)');
          break;
        case 404:
          toast.warning(serverMsg || 'Ressource introuvable (404)');
          break;
        case 409:
          toast.warning(serverMsg || 'Conflit — ressource déjà existante (409)');
          break;
        case 422:
          toast.warning(serverMsg || 'Données non traitables (422)');
          break;
        case 500:
          toast.error(serverMsg || 'Erreur interne du serveur (500)');
          break;
        case 0:
          toast.error('Serveur inaccessible — vérifiez que le backend tourne sur :8080');
          break;
        default:
          toast.error(`Erreur ${err.status}: ${serverMsg || err.message}`);
      }
      return throwError(() => err);
    })
  );
};
