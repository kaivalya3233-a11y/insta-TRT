'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  class Ticket extends Model {
    static associate(models) {
      this.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'raisedBy'
      });
      this.belongsTo(models.User, {
        foreignKey: 'engineer_id',
        as: 'assignedTo'
      });
      this.hasMany(models.Message, {
        foreignKey: 'ticket_id',
        as: 'messages'
      });
      this.hasMany(models.TicketRequest, {
        foreignKey: 'ticket_id',
        as: 'requests'
      });
    }
  }

  Ticket.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    subject: {
      type: DataTypes.STRING,
      allowNull: false
    },
    device_type: {
      type: DataTypes.ENUM('Mobile', 'Laptop', 'Network', 'Printer', 'Router', 'Other'),
      allowNull: false
    },
    issue_type: {
      type: DataTypes.ENUM('Software', 'Hardware', 'Other'),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    attachment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('Raised', 'Assigned', 'In Progress', 'Completed', 'Blocked', 'Halted'),
      defaultValue: 'Raised',
      allowNull: true
    },
    priority: {
      type: DataTypes.ENUM('Critical', 'High', 'Medium', 'Low'),
      defaultValue: 'Low',
      allowNull: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    engineer_id: {
      type: DataTypes.UUID,
      allowNull: true
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Ticket',
    tableName: 'tickets'
  });

  return Ticket;
};