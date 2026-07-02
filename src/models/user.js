'use strict';
import { Model } from 'sequelize';

export default (sequelize, DataTypes) => {
  /**** User model definition ****/
  class User extends Model {
    static associate(models) {
      this.hasMany(models.Ticket, {
        foreignKey: 'user_id',
        as: 'raisedTickets'
      });
      this.hasMany(models.Ticket, {
        foreignKey: 'engineer_id',
        as: 'assignedTickets'
      });
      this.hasMany(models.Message, {
        foreignKey: 'user_id',
        as: 'messages'
      });
    }
  }

  User.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('user', 'engineer', 'admin'),
      defaultValue: 'user',
      allowNull: false
    },
    employee_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    organization: {
      type: DataTypes.STRING,
      allowNull: false
    },
    /**** Added circle as requested ****/
    circle: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users'
  });

  return User;
};