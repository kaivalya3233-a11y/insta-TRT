'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class TicketRequest extends Model {
    static associate(models) {
      this.belongsTo(models.Ticket, {
        foreignKey: 'ticket_id',
        as: 'ticket'
      });
      this.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'engineer'
      });
    }
  }

  TicketRequest.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    ticket_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
      defaultValue: 'Pending',
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'TicketRequest',
    tableName: 'ticket_requests'
  });

  return TicketRequest;
};