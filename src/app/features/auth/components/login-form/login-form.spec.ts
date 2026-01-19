import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { LoginFormComponent } from './login-form';

describe('LoginFormComponent', () => {
  let component: LoginFormComponent;
  let fixture: ComponentFixture<LoginFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginFormComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form initially', () => {
    expect(component.loginForm.valid).toBeFalse();
  });

  it('should validate email format', () => {
    component.emailControl.setValue('invalid');
    expect(component.emailControl.hasError('email')).toBeTrue();

    component.emailControl.setValue('valid@email.com');
    expect(component.emailControl.hasError('email')).toBeFalse();
  });

  it('should validate password minimum length', () => {
    component.passwordControl.setValue('12345');
    expect(component.passwordControl.hasError('minlength')).toBeTrue();

    component.passwordControl.setValue('123456');
    expect(component.passwordControl.hasError('minlength')).toBeFalse();
  });

  it('should toggle password visibility', () => {
    expect(component.showPassword()).toBeFalse();
    component.togglePasswordVisibility();
    expect(component.showPassword()).toBeTrue();
    component.togglePasswordVisibility();
    expect(component.showPassword()).toBeFalse();
  });

  it('should emit submitLogin on valid form submission', () => {
    const spy = spyOn(component.submitLogin, 'emit');

    component.emailControl.setValue('test@example.com');
    component.passwordControl.setValue('password123');
    component.onSubmit();

    expect(spy).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  it('should not emit submitLogin on invalid form', () => {
    const spy = spyOn(component.submitLogin, 'emit');

    component.onSubmit();

    expect(spy).not.toHaveBeenCalled();
  });
});
