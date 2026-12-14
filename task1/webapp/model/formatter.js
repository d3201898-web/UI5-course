sap.ui.define([], function () {
    "use strict";

    function count(aEmployees, sStatus) {
        return String((aEmployees || []).filter(function (e) {
            return !sStatus || e.Status === sStatus;
        }).length);
    }

    return {
        initials: function (sName) {
            return (sName || "").split(" ").map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toUpperCase();
        },

        statusState: function (sStatus) {
            return { "Active": "Success", "On Leave": "Warning", "Resigned": "Error" }[sStatus] || "None";
        },

        countAll: function (a) { return count(a); },
        countActive: function (a) { return count(a, "Active"); },
        countOnLeave: function (a) { return count(a, "On Leave"); }
    };
});
