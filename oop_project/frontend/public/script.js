document.addEventListener('DOMContentLoaded', () => {
    const fetchBtn = document.getElementById('fetchDataBtn');
    const grid = document.getElementById('vehicleGrid');
    const status = document.getElementById('statusIndicator');
    
    // Form elements
    const addVehicleForm = document.getElementById('addVehicleForm');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitVehicleBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const formTitle = document.getElementById('formTitle');
    const formDesc = document.getElementById('formDesc');
    let currentEditId = null;

    cancelEditBtn.addEventListener('click', () => {
        resetFormState();
    });

    function resetFormState() {
        currentEditId = null;
        addVehicleForm.reset();
        formTitle.textContent = 'Add to Database';
        formDesc.textContent = 'Submitting this form persists the vehicle to the SQLite Database';
        submitBtn.innerHTML = '<span class="icon">➕</span> Save to Database';
        cancelEditBtn.style.display = 'none';
        formStatus.textContent = '';
        formStatus.className = 'form-status';
    }

    addVehicleForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const type = document.getElementById('vType').value;
        const brand = document.getElementById('vBrand').value;
        const name = document.getElementById('vName').value;
        const year = document.getElementById('vYear').value;
        const specs = document.getElementById('vSpecs').value;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="icon">⏳</span> Saving...';
        formStatus.textContent = '';
        formStatus.className = 'form-status';

        const method = currentEditId ? 'PUT' : 'POST';
        const endpoint = currentEditId ? `/api/vehicles/${currentEditId}` : '/api/vehicles';

        try {
            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ type, brand, name, year: parseInt(year, 10), specs })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Failed to save vehicle');
            }

            formStatus.textContent = currentEditId ? 'Vehicle successfully updated!' : 'Vehicle successfully saved to Database!';
            formStatus.classList.add('success');
            
            // Revert state
            resetFormState();

            // Automatically click the fetch button to update the grid
            fetchBtn.click();
        } catch (error) {
            console.error('Save error:', error);
            formStatus.textContent = 'Error: ' + error.message;
            formStatus.classList.add('error');
        } finally {
            submitBtn.disabled = false;
            if (!currentEditId) {
                submitBtn.innerHTML = '<span class="icon">➕</span> Save to Database';
            } else {
                submitBtn.innerHTML = '<span class="icon">💾</span> Update Vehicle';
            }
            
            setTimeout(() => {
                formStatus.textContent = '';
                formStatus.className = 'form-status';
            }, 4000);
        }
    });

    fetchBtn.addEventListener('click', async () => {
        fetchBtn.disabled = true;
        fetchBtn.innerHTML = '<span class="icon">⏳</span> Processing...';
        status.textContent = 'Compiling and running C++ executable...';
        status.style.color = '#eab308'; // yellow
        
        try {
            const response = await fetch('/api/vehicles');
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            
            status.textContent = 'Successfully loaded from C++!';
            status.style.color = '#10b981'; // green
            
            renderVehicles(data);
        } catch (error) {
            console.error('Fetch error:', error);
            status.textContent = 'Failed to fetch data. Check console.';
            status.style.color = '#ef4444'; // red
            grid.innerHTML = `
                <div class="empty-state">
                    <p style="color: #ef4444">Error fetching data. Is the Node server running and C++ compiled?</p>
                </div>
            `;
        } finally {
            fetchBtn.disabled = false;
            fetchBtn.innerHTML = '<span class="icon">🚀</span> Execute C++ Backend';
            
            // Reset status after a few seconds
            setTimeout(() => {
                if (status.textContent.includes('Success')) {
                    status.textContent = 'Ready';
                    status.style.color = 'var(--text-secondary)';
                }
            }, 3000);
        }
    });

    function renderVehicles(vehicles) {
        grid.innerHTML = ''; // Clear current items
        
        if (!vehicles || vehicles.length === 0) {
            grid.innerHTML = '<div class="empty-state"><p>No vehicles returned from the C++ program.</p></div>';
            return;
        }

        vehicles.forEach((vehicle, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            // Staggered animation delay
            card.style.animationDelay = `${index * 0.15}s`;
            
            // Every vehicle now has an ID due to SQLite seeding natively!
            const safePayload = encodeURIComponent(JSON.stringify(vehicle));
            const actionHtml = `
                <div class="card-actions">
                    <button class="action-btn edit-btn" data-payload="${safePayload}" title="Edit Vehicle">✏️</button>
                    <button class="action-btn delete-btn" data-id="${vehicle.id}" title="Delete Vehicle">🗑️</button>
                </div>
            `;

            card.innerHTML = `
                ${actionHtml}
                <div class="card-header">
                    <span class="card-type">${vehicle.type}</span>
                    <span class="card-year">${vehicle.year}</span>
                </div>
                <h2 class="card-title">${vehicle.name}</h2>
                <div class="card-brand">Manufactured by ${vehicle.brand}</div>
                
                <div class="card-specs">
                    <strong>Specifications:</strong><br>
                    ${vehicle.specs}
                </div>
            `;
            
            grid.appendChild(card);
        });

        // Add event listeners securely for dynamicelement action buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const payload = JSON.parse(decodeURIComponent(e.currentTarget.getAttribute('data-payload')));
                
                // Populate Form
                document.getElementById('vType').value = payload.type;
                document.getElementById('vBrand').value = payload.brand;
                document.getElementById('vName').value = payload.name;
                document.getElementById('vYear').value = payload.year;
                document.getElementById('vSpecs').value = payload.specs || '';
                
                currentEditId = payload.id;
                formTitle.textContent = 'Update Vehicle';
                formDesc.textContent = 'Editing existing vehicle ID: ' + payload.id;
                submitBtn.innerHTML = '<span class="icon">💾</span> Update Vehicle';
                cancelEditBtn.style.display = 'block';
                
                // Scroll to form cleanly
                addVehicleForm.scrollIntoView({ behavior: 'smooth' });
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const delId = e.currentTarget.getAttribute('data-id');
                if(!confirm(`Are you sure you want to delete vehicle #${delId}?`)) return;
                
                try {
                    const response = await fetch(`/api/vehicles/${delId}`, { method: 'DELETE' });
                    if (!response.ok) throw new Error('Deletion failed');
                    // Automatically click the fetch button to update the grid
                    fetchBtn.click();
                } catch(error) {
                    console.error("Delete Error", error);
                    alert("Could not delete vehicle!");
                }
            });
        });
    }
});
