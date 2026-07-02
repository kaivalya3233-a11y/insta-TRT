'use strict';
import sequelize, { DataTypes } from '../config/database.js';

/**** Import all model files ****/
import userModel from './user.js';
import ticketModel from './ticket.js';
import messageModel from './message.js';
import ticketRequestModel from './ticket_request.js';
/**** End of import all model files ****/

/**** Initialize all models ****/
const models = {
  User: userModel(sequelize, DataTypes),
  Ticket: ticketModel(sequelize, DataTypes),
  Message: messageModel(sequelize, DataTypes),
  TicketRequest: ticketRequestModel(sequelize, DataTypes)
};
/**** End of initialize all models ****/

/**** Set up associations based on the models object ****/
Object.values(models).forEach((model) => {
  if (model.associate) {
    model.associate(models);
  }
});
/**** End of setup associations ****/

export default models;