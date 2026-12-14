sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageToast",
    "hr/hub/model/formatter"
], function (Controller, JSONModel, Filter, FilterOperator, Sorter, MessageToast, formatter) {
    "use strict";

    function emptyForm() {
        return { Name: "", Email: "", Department: "IT", Role: "", Location: "", Salary: "", Active: true };
    }

    return Controller.extend("hr.hub.controller.Main", {
        formatter: formatter,

        onInit: function () {
            this.getView().setModel(new JSONModel(emptyForm()), "form");
            this._bDescending = false;
        },

        _text: function (sKey, aArgs) {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(sKey, aArgs);
        },

        onUpdateFinished: function (oEvent) {
            this.byId("tableTitle").setText(this._text("employeesCount", [oEvent.getParameter("total")]));
        },

        // Department select + search field share one handler so both filters always apply together
        onFilter: function () {
            var sDept = this.byId("deptSelect").getSelectedKey();
            var sQuery = this.byId("search").getValue().trim();
            var aFilters = [];
            if (sDept) {
                aFilters.push(new Filter("Department", FilterOperator.EQ, sDept));
            }
            if (sQuery) {
                aFilters.push(new Filter("Name", FilterOperator.Contains, sQuery));
            }
            this.byId("employeeTable").getBinding("items").filter(aFilters);
        },

        onSort: function () {
            this._sortByName(!this._bDescending);
        },

        _sortByName: function (bDescending) {
            this._bDescending = bDescending;
            this.byId("employeeTable").getBinding("items").sort([
                new Sorter("Department", false, true),
                new Sorter("Name", bDescending)
            ]);
        },

        onEmployeePress: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var oPanel = this.byId("detailsPanel");
            oPanel.bindElement(oContext.getPath());
            oPanel.setVisible(true);
            MessageToast.show(this._text("showing", [oContext.getProperty("Name")]));
        },

        onReset: function () {
            this.byId("deptSelect").setSelectedKey("");
            this.byId("search").setValue("");
            this.onFilter();
            this._sortByName(false);
            this.byId("detailsPanel").setVisible(false);
        },

        onAddEmployee: function () {
            var oForm = this.getView().getModel("form").getData();
            var bNameOk = oForm.Name.trim().length > 0;
            var bEmailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(oForm.Email.trim());

            this.byId("nameInput").setValueState(bNameOk ? "None" : "Error");
            this.byId("emailInput").setValueState(bEmailOk ? "None" : "Error");
            if (!bNameOk || !bEmailOk) {
                MessageToast.show(this._text("invalidForm"));
                return;
            }

            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/employees");
            var oEmployee = {
                ID: "E" + String(aEmployees.length + 1).padStart(3, "0"),
                Name: oForm.Name.trim(),
                Department: oForm.Department,
                Role: oForm.Role.trim(),
                Email: oForm.Email.trim(),
                JoiningDate: new Date().toLocaleDateString("en-CA"), // local yyyy-MM-dd
                Salary: Number(oForm.Salary) || 0,
                Status: oForm.Active ? "Active" : "Inactive",
                Location: oForm.Location.trim()
            };

            // new array reference so the tile counters (bound to /employees) re-run their formatters
            oModel.setProperty("/employees", aEmployees.concat(oEmployee));
            MessageToast.show(this._text("employeeAdded", [oEmployee.Name]));
            this.onClear();
        },

        onClear: function () {
            this.getView().getModel("form").setData(emptyForm());
            this.byId("nameInput").setValueState("None");
            this.byId("emailInput").setValueState("None");
        }
    });
});
