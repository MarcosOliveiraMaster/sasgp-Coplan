import { Request, Response, Router } from 'express';
import { loginController } from '../useCases/login';
import { listUsersController } from '../useCases/list-users';
import { changeUserPermissionController } from '../useCases/change-user-permission';
import { newUserController } from '../useCases/new-user';

const usersRoutes = Router();

usersRoutes.get('/users', (request: Request, response: Response) => {
  return listUsersController.handler(request, response);
} );

usersRoutes.post('/users', (req: Request, res: Response) => {
  return newUserController.handler(req, res);
});

usersRoutes.post('/users/login', (request: Request, response: Response) => {
  return loginController.handler(request, response);
});

usersRoutes.patch('/users/:personID', (request: Request, response: Response) => {
  return changeUserPermissionController.handler(request, response);
});

usersRoutes.get('/whatsapp/webhook', (request: Request, response: Response) => {
  console.log(request.query);

  const hub = request.query['hub.challenge'];
  console.log(hub);

  return response.send(hub);
});

usersRoutes.post('/whatsapp/webhook', (request: Request, response: Response) => {
  const resposta = JSON.stringify(request.body);
  console.log(resposta);

  const hub = request.query['hub.challenge'];
  console.log(hub);

  return response.json({ ok: true });
});

export { usersRoutes };
