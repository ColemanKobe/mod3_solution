(function() {
    'use strict';
    angular.module('NarrowItDownApp', [])
    .controller('NarrowItDownController', NarrowItDownController)
    .service('MenuSearchService', MenuSearchService)
    .constant('ApiBasePath', 'https://coursera-jhu-default-rtdb.firebaseio.com')
    .directive('foundItems', FoundItemsDirective);

    function FoundItemsDirective() {
        var ddo = {
            restrict: 'E',
            scope: {
                foundItems: '<',
                onRemove: '&',
                loading: '<',
                narrowedDown: '<'
            },
            templateUrl: 'foundItems.template.html'
        };
        return ddo;
    }

    NarrowItDownController.$inject = ['MenuSearchService'];
    function NarrowItDownController(MenuSearchService) {
        var menu = this;
        menu.searchTerm = "";
        menu.found = [];
        menu.narrowedDown = false; // Add this boolean property
        menu.loading = false; // Add loading state

        menu.narrowDown = function() {
            menu.loading = true; // Set loading to true when starting
            menu.narrowedDown = true; // Set narrowed down to true

            if (menu.searchTerm.trim() === "") {
                menu.found = [];
                menu.loading = false;
                return;
            }
            var promise = MenuSearchService.getMatchedMenuItems(menu.searchTerm);
            promise.then(function(response) {
                menu.found = response;
                menu.loading = false; // Set loading to false when done
            }).catch(function(error) {
                console.log("Error occurred: ", error);
                menu.loading = false; // Set loading to false on error
            });
        };
        menu.removeItem = function(itemIndex) {
            menu.found.splice(itemIndex, 1);
        };
    }

    MenuSearchService.$inject = ['$http', 'ApiBasePath'];
    function MenuSearchService($http, ApiBasePath) {
        var service = this;
        service.getMatchedMenuItems = function(searchTerm) {
            return $http({
                url: ApiBasePath + '/menu_items.json'
                })
                .then(function(result) {
                    var foundItems = [];
                    
                    // If no search term, return empty array
                    if (!searchTerm) {
                        return foundItems;
                    }
                    
                    // Loop through each category (A, B, C, etc.)
                    for (var categoryKey in result.data) {
                        var category = result.data[categoryKey];
                        
                        // Loop through menu_items in each category
                        if (category.menu_items) {
                            for (var i = 0; i < category.menu_items.length; i++) {
                                var menuItem = category.menu_items[i];
                                
                                // Check if search term appears in description (case insensitive)
                                if (menuItem.description && 
                                    menuItem.description.toLowerCase().includes(searchTerm.toLowerCase())) {
                                  foundItems.push(menuItem);
                                }
                              }
                        }
                    }
                    return foundItems;
                });
        };
    }
})();
